import { useState } from 'react';
import { ChevronDown, HelpCircle, Mail, MessageCircle, Globe } from 'lucide-react';

const FAQ_ITEMS = [
    {
        category: 'Getting Started',
        questions: [
            {
                q: 'What is TripLink AI and how does it work?',
                a: 'TripLink AI is your intelligent travel companion powered by artificial intelligence. You tell us your destination, travel dates, and your current mood or emotion — and our AI engine automatically generates a personalized, day-by-day itinerary filled with the best local experiences, restaurants, and hidden gems tailored just for you.'
            },
            {
                q: 'How do I plan my first trip?',
                a: 'Click the blue "Plan New Trip" button on the left sidebar. You\'ll be asked to enter a city, select your travel dates, number of travelers, and optionally how you\'re feeling (your "travel emotion"). Once submitted, the AI will generate your full itinerary in seconds with real places, ratings, and photos.'
            },
            {
                q: 'How do I update my travel preferences?',
                a: 'Go to your Profile page by clicking your avatar or "Profile" in the sidebar. From there, scroll to the Preferences section where you can update your interests (Adventure, Culture, Food, etc.), budget type, and preferred mode of transport. The AI uses these to refine your recommendations.'
            }
        ]
    },
    {
        category: 'Trips & Itineraries',
        questions: [
            {
                q: 'How do I save or pin a trip?',
                a: 'Inside any Trip Details page, click the bookmark icon at the top right of the trip card. A pinned trip will appear in your "Saved Trips" collection on the My Trips page so you can always find it quickly.'
            },
            {
                q: 'How do I delete a trip?',
                a: 'Navigate to My Trips, find the trip you want to remove, and click the delete (trash) icon on the trip card. You will be asked to confirm before it is permanently removed from your account.'
            },
            {
                q: 'What does "Mark as Visited" do?',
                a: 'On any Trip Details page, each place in your itinerary has a checkbox.  Checking it marks that place as visited and adds it to your profile\'s visited places count. Once you visit 5 places, you\'ll receive a milestone notification as a reward for your exploration!'
            }
        ]
    },
    {
        category: 'Travel Companions',
        questions: [
            {
                q: 'How does the Companion Matching system work?',
                a: 'TripLink AI finds other registered travelers who are planning a trip to the same city around the same dates as you. It calculates a "Match Score" based on your shared travel interests. You can send a companion request directly from your Discover or Home page.'
            },
            {
                q: 'How do I invite a travel companion?',
                a: 'When viewing a companion suggestion, click the "Connect" or "Send Request" button on their card. The other user will receive a notification about your request. Once they accept, you are connected as travel companions and can start chatting.'
            }
        ]
    },
    {
        category: 'Account & Privacy',
        questions: [
            {
                q: 'Is my personal data safe on TripLink AI?',
                a: 'Yes. All passwords are securely hashed using bcrypt and are never stored in plain text. Your session is protected by JSON Web Tokens (JWT) that expire automatically. We do not share your personal data with any third parties.'
            },
            {
                q: 'How do I change my password?',
                a: 'Go to your Profile page and look for the "Change Password" section. You will need to enter your current password and then your new password. The change is saved securely immediately.'
            }
        ]
    }
];

const AccordionItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={`border border-border-light rounded-2xl overflow-hidden transition-all duration-300 ${isOpen ? 'shadow-lg shadow-primary/5' : ''}`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between px-6 py-5 text-left transition-colors duration-300 ${isOpen ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'}`}
            >
                <span className={`font-bold text-[15px] pr-4 transition-colors ${isOpen ? 'text-primary' : 'text-text-dark'}`}>
                    {question}
                </span>
                <ChevronDown
                    className={`w-5 h-5 flex-shrink-0 transition-all duration-300 ${isOpen ? 'rotate-180 text-primary' : 'text-text-light'}`}
                />
            </button>

            <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
                <p className="px-6 py-5 text-[14px] text-text-medium leading-relaxed border-t border-border-light bg-white">
                    {answer}
                </p>
            </div>
        </div>
    );
};

const HelpPage = () => {
    return (
        <div className="max-w-4xl mx-auto">

            {/* Header */}
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-blue-50 rounded-2xl">
                        <HelpCircle className="w-6 h-6 text-primary" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-text-dark tracking-tight">Help Center</h1>
                </div>
                <p className="text-text-medium ml-14 text-[15px] leading-relaxed">
                    Find answers to common questions about TripLink AI below. Can't find what you're looking for?{' '}
                    <a
                        href="mailto:mishalakbar205@gmail.com?subject=TripLink AI - Help Request"
                        className="text-primary font-bold hover:underline"
                    >
                        Email us directly.
                    </a>
                </p>
            </div>

            {/* FAQ Categories */}
            <div className="flex flex-col gap-10">
                {FAQ_ITEMS.map((section) => (
                    <div key={section.category}>
                        <h2 className="text-xs font-extrabold text-text-light uppercase tracking-[0.2em] mb-4 pl-1">
                            {section.category}
                        </h2>
                        <div className="flex flex-col gap-3">
                            {section.questions.map((item, i) => (
                                <AccordionItem key={i} question={item.q} answer={item.a} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Contact Card */}
            <div className="mt-14 bg-gradient-to-br from-primary to-blue-600 rounded-[32px] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                    <h3 className="text-2xl font-extrabold mb-2">Still need help?</h3>
                    <p className="text-blue-100 text-[14px] leading-relaxed">
                        Our team is happy to assist with any issue or question you have. We typically respond within 24 hours.
                    </p>
                </div>
                <a
                    href="mailto:mishalakbar205@gmail.com?subject=TripLink AI - Support Request"
                    className="flex-shrink-0 flex items-center gap-3 bg-white text-primary px-6 py-3.5 rounded-2xl font-bold text-sm hover:scale-105 transition-transform shadow-lg"
                >
                    <Mail className="w-5 h-5" />
                    Email Support
                </a>
            </div>

        </div>
    );
};

export default HelpPage;
