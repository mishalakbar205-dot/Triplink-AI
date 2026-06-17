import { Bell, Check, Clock, ExternalLink, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const NotificationPanel = ({ notifications, onMarkRead, onClose }) => {
    const navigate = useNavigate();

    const getIcon = (type) => {
        switch (type) {
            case 'companion': return <div className="p-2 bg-blue-100 rounded-lg"><Bell className="w-4 h-4 text-primary" /></div>;
            case 'milestone': return <div className="p-2 bg-yellow-100 rounded-lg"><Check className="w-4 h-4 text-yellow-600" /></div>;
            case 'trip': return <div className="p-2 bg-green-100 rounded-lg"><ExternalLink className="w-4 h-4 text-green-600" /></div>;
            case 'message': return <div className="p-2 bg-purple-100 rounded-lg"><MessageSquare className="w-4 h-4 text-purple-600" /></div>;
            default: return <div className="p-2 bg-gray-100 rounded-lg"><Bell className="w-4 h-4 text-gray-500" /></div>;
        }
    };

    const handleItemClick = (notification) => {
        onMarkRead(notification._id);
        if (notification.link) {
            navigate(notification.link);
        }
        onClose();
    };

    return (
        <div className="absolute top-16 right-0 w-[380px] bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            {/* Header */}
            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                <h3 className="font-bold text-lg text-text-dark">Notifications</h3>
                <span className="text-xs font-bold text-primary bg-blue-50 px-2 py-1 rounded-full">
                    {notifications.filter(n => !n.isRead).length} New
                </span>
            </div>

            {/* List */}
            <div className="max-h-[400px] overflow-y-auto">
                {notifications.length > 0 ? (
                    notifications.map((n) => (
                        <div 
                            key={n._id}
                            onClick={() => handleItemClick(n)}
                            className={`p-5 border-b border-gray-50 flex gap-4 cursor-pointer transition-colors hover:bg-gray-50 ${!n.isRead ? 'bg-blue-50/30' : ''}`}
                        >
                            {getIcon(n.type)}
                            <div className="flex-1 flex flex-col gap-1">
                                <div className="flex justify-between items-start">
                                    <span className="font-bold text-sm text-text-dark leading-tight">{n.title}</span>
                                    {!n.isRead && <div className="w-2 h-2 bg-primary rounded-full mt-1"></div>}
                                </div>
                                <p className="text-xs text-text-medium leading-relaxed">{n.message}</p>
                                <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-text-light uppercase tracking-wider">
                                    <Clock className="w-3 h-3 text-text-light" />
                                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="py-20 flex flex-col items-center justify-center text-center px-10">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <Bell className="w-8 h-8 text-gray-300" />
                        </div>
                        <h4 className="font-bold text-text-dark mb-1">All Caught Up!</h4>
                        <p className="text-sm text-text-light leading-relaxed">No new notifications for you right now.</p>
                    </div>
                )}
            </div>

            {/* View All */}
            <div className="p-4 bg-gray-50/50 border-t border-gray-50 text-center">
                <button 
                    onClick={onClose}
                    className="text-xs font-bold text-text-light hover:text-primary transition-colors uppercase tracking-widest"
                >
                    Close Panel
                </button>
            </div>
        </div>
    );
};

export default NotificationPanel;
