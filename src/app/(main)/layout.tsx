import { ChildrenProps } from "@/types";

const MainLayout = ({ children }: ChildrenProps) => {
  return <div className="min-h-screen bg-slate-50">{children}</div>;
};

export default MainLayout;