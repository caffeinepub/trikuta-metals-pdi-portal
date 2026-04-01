import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  type Part = {
    id : Nat;
    partNumber : Text;
    partName : Text;
    category : Text;
    description : Text;
    specifications : Text;
    image : ?Storage.ExternalBlob;
    createdAt : Int;
  };

  module Part {
    public func compare(part1 : Part, part2 : Part) : Order.Order {
      Nat.compare(part1.id, part2.id);
    };
  };

  type PartDTO = {
    partNumber : Text;
    partName : Text;
    category : Text;
    description : Text;
    specifications : Text;
    image : ?Storage.ExternalBlob;
  };

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let parts = Map.empty<Nat, Part>();
  var nextPartId = 1;

  func toPart(partDTO : PartDTO, id : Nat, createdAt : Time.Time) : Part {
    {
      id;
      partNumber = partDTO.partNumber;
      partName = partDTO.partName;
      category = partDTO.category;
      description = partDTO.description;
      specifications = partDTO.specifications;
      image = partDTO.image;
      createdAt;
    };
  };

  // Simple credential verification (public, no auth needed)
  public query func verifyAdmin(id : Text, password : Text) : async Bool {
    id == "admin" and password == "trikuta2024";
  };

  // Add new part - open to all (admin verified client-side)
  public shared func addPart(partDTO : PartDTO) : async Nat {
    let part = toPart(partDTO, nextPartId, Time.now());
    parts.add(nextPartId, part);
    nextPartId += 1;
    part.id;
  };

  // Edit existing part - open to all (admin verified client-side)
  public shared func editPart(id : Nat, partDTO : PartDTO) : async () {
    switch (parts.get(id)) {
      case (null) { Runtime.trap("Part not found") };
      case (?existingPart) {
        let updatedPart = {
          id;
          partNumber = partDTO.partNumber;
          partName = partDTO.partName;
          category = partDTO.category;
          description = partDTO.description;
          specifications = partDTO.specifications;
          image = partDTO.image;
          createdAt = existingPart.createdAt;
        };
        parts.add(id, updatedPart);
      };
    };
  };

  // Delete part - open to all (admin verified client-side)
  public shared func deletePart(id : Nat) : async () {
    if (not parts.containsKey(id)) {
      Runtime.trap("Part not found");
    };
    parts.remove(id);
  };

  // Public: Get part by ID
  public query func getPart(id : Nat) : async ?Part {
    parts.get(id);
  };

  // Public: Search parts by number
  public query func searchPartsByNumber(searchTerm : Text) : async [Part] {
    let filteredParts = parts.values().filter(
      func(p) {
        p.partNumber.toLower().contains(#text(searchTerm.toLower()));
      }
    );
    filteredParts.toArray().sort();
  };

  // Public: Get all parts
  public query func getAllParts() : async [Part] {
    parts.values().toArray().sort();
  };
};
