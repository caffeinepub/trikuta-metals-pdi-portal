import { Toaster } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Part } from "./backend";
import BottomNav from "./components/BottomNav";
import Header from "./components/Header";
import { useActor } from "./hooks/useActor";
import AdminPage from "./pages/AdminPage";
import PhotoSearchPage from "./pages/PhotoSearchPage";
import SearchPage from "./pages/SearchPage";

export type Tab = "search" | "photo" | "admin";

export default function App() {
  const [currentTab, setCurrentTab] = useState<Tab>("search");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const { actor, isFetching } = useActor();

  const {
    data: parts = [],
    isLoading,
    refetch,
  } = useQuery<Part[]>({
    queryKey: ["parts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllParts();
    },
    enabled: !!actor && !isFetching,
  });

  useEffect(() => {
    if (actor && !isFetching) refetch();
  }, [actor, isFetching, refetch]);

  return (
    <div className="flex flex-col min-h-screen max-w-[480px] mx-auto bg-[#F8F9FA] relative">
      <Toaster />
      <Header
        isAdminLoggedIn={isAdminLoggedIn}
        onLogout={() => setIsAdminLoggedIn(false)}
      />
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          {currentTab === "search" && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SearchPage parts={parts} isLoading={isLoading} />
            </motion.div>
          )}
          {currentTab === "photo" && (
            <motion.div
              key="photo"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PhotoSearchPage parts={parts} />
            </motion.div>
          )}
          {currentTab === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdminPage
                isAdminLoggedIn={isAdminLoggedIn}
                onLoginSuccess={() => setIsAdminLoggedIn(true)}
                parts={parts}
                onPartsChange={() => refetch()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <BottomNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        isAdminLoggedIn={isAdminLoggedIn}
      />
    </div>
  );
}
