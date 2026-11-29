import { ChildrenProps } from "@/types";

const MainLayout = ({ children }: ChildrenProps) => {
    return (
        <div>
            {children}
        </div>
    );
};

export default MainLayout;