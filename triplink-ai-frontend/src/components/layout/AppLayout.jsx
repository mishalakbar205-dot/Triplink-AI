import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavigation from './TopNavigation';

const AppLayout = () => {
  return (
    <div className="flex min-h-screen bg-brand-bg font-sans">
      <Sidebar />
      <div className="flex-1 ml-[240px] flex flex-col min-h-screen relative">
        <TopNavigation />
        <main className="flex-1 px-8 pb-12 pt-24 overflow-y-auto">
           <div className="max-w-7xl mx-auto w-full">
              <Outlet />
           </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
