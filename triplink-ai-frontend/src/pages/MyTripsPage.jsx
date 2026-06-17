import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, ChevronRight, Plus, Map as MapIcon, Clock, Trash2, Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../services/api';
import ConfirmationModal from '../components/ConfirmationModal';

const MyTripsPage = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tripToDelete, setTripToDelete] = useState(null);
  const navigate = useNavigate();

  const fetchTrips = async () => {
    try {
      const res = await api.get('/trips');
      setTrips(res.data.data.trips);
    } catch (err) {
      toast.error('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDelete = async () => {
    if (!tripToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/trips/${tripToDelete}`);
      toast.success('Trip deleted successfully');
      setTrips(prev => prev.filter(t => t._id !== tripToDelete));
      setTripToDelete(null);
    } catch (err) {
      toast.error('Failed to delete trip');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-4">
        <div className="animate-spin w-10 h-10 border-4 border-gray-100 border-t-primary rounded-full"></div>
        <p className="text-text-medium font-medium">Loading your journeys...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex justify-between items-center">
         <div>
            <h1 className="text-3xl font-bold text-text-dark">My Trips</h1>
            <p className="text-text-medium mt-1">Manage and view your planned adventures in one place.</p>
         </div>
         <button 
           onClick={() => navigate('/planner')}
           className="btn-primary flex items-center gap-2"
         >
            <Plus className="w-5 h-5" /> Plan New Trip
         </button>
      </div>

      {trips.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-gray-200 rounded-[32px] p-20 text-center flex flex-col items-center gap-6">
           <div className="bg-gray-50 p-6 rounded-full">
              <MapIcon className="w-12 h-12 text-gray-300" />
           </div>
           <div className="max-w-md">
              <h2 className="text-2xl font-bold text-text-dark mb-2">No trips found</h2>
              <p className="text-text-medium">You haven't planned any trips yet. Start your journey by creating an AI-powered itinerary today.</p>
           </div>
           <button onClick={() => navigate('/planner')} className="btn-primary">Get Started</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {trips.map((trip) => (
             <div 
               key={trip._id} 
               onClick={() => navigate(`/trips/${trip._id}`)}
               className="bg-card-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 group cursor-pointer hover:shadow-lg transition-all border-l-4 hover:border-l-primary relative"
             >
                {/* Delete Button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setTripToDelete(trip._id);
                  }}
                  className="absolute top-6 right-6 p-2 rounded-xl bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white z-10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-50 text-primary px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                         {trip.status}
                      </div>
                      {trip.isSaved && (
                        <div className="bg-primary/10 text-primary p-1 rounded-lg" title="Pinned to Profile">
                          <Bookmark className="w-3 h-3 fill-primary" />
                        </div>
                      )}
                    </div>
                   <div className="bg-gray-50 text-text-light px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mr-10">
                      <Clock className="w-3 h-3" /> {format(new Date(trip.createdAt), 'MMM dd')}
                   </div>
                </div>
                
                <h3 className="text-2xl font-bold text-text-dark mb-4 group-hover:text-primary transition-colors">Trip to {trip.city}</h3>
                
                <div className="flex flex-col gap-3 mb-8">
                   <div className="flex items-center gap-2.5 text-text-medium">
                      <Calendar className="w-4 h-4 text-primary opacity-70" />
                      <span className="text-sm font-semibold">
                        {format(new Date(trip.dateFrom), 'MMM dd')} - {format(new Date(trip.dateTo), 'MMM dd')}
                      </span>
                   </div>
                   <div className="flex items-center gap-2.5 text-text-medium">
                      <Users className="w-4 h-4 text-primary opacity-70" />
                      <span className="text-sm font-semibold">{trip.numberOfPeople} Travelers</span>
                   </div>
                </div>

                <div className="pt-6 border-t border-gray-100 flex justify-between items-center group-hover:translate-x-1 transition-transform">
                   <span className="text-sm font-bold text-text-medium uppercase tracking-widest text-[11px]">View Itinerary</span>
                   <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary" />
                </div>
             </div>
           ))}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal 
        isOpen={!!tripToDelete}
        onClose={() => setTripToDelete(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Trip?"
        message="This will permanently remove your itinerary and all planned activities. This action cannot be undone."
      />
    </div>
  );
};

export default MyTripsPage;
