import React from 'react';
import { FaSearch, FaMapMarkerAlt, FaBell, FaComment, FaCheckCircle, FaStar, FaUpload, FaUserCheck, FaShieldAlt, FaGift } from 'react-icons/fa';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion'; 
import { useNavigate } from 'react-router';
const HowItWorks = () => {
  const navigate = useNavigate();
  const steps = [
    {
      id: 1,
      title: "Report Lost Item",
      description: "Can't find your item? Report it with details like photos, location, description, and contact information.",
      icon: <FaUpload className="text-blue-400 text-2xl" />,
      features: [
        "Upload clear photos of your item",
        "Add detailed description",
        "Set location where it was lost",
        "Provide contact details"
      ],
      color: "blue"
    },
    {
      id: 2,
      title: "Found an Item?",
      description: "Found something that doesn't belong to you? Report it to help reunite it with its owner.",
      icon: <FaSearch className="text-green-400 text-2xl" />,
      features: [
        "Upload photos of found item",
        "Set current location",
        "Add item description",
        "Make it visible to potential owners"
      ],
      color: "green"
    },
    {
      id: 3,
      title: "Smart Matching",
      description: "Our AI-powered system automatically matches lost and found items based on descriptions, locations, and images.",
      icon: <FaUserCheck className="text-purple-400 text-2xl" />,
      features: [
        "AI-powered image recognition",
        "Location-based matching",
        "Description similarity analysis",
        "Instant match notifications"
      ],
      color: "purple"
    },
    {
      id: 4,
      title: "Secure Chat",
      description: "Once a match is found, communicate securely through our in-app chat to verify details and arrange return.",
      icon: <FaComment className="text-yellow-400 text-2xl" />,
      features: [
        "End-to-end encrypted messaging",
        "Photo sharing capability",
        "Location sharing options",
        "Safe communication channel"
      ],
      color: "yellow"
    },
    {
      id: 6,
      title: "Earn Rewards",
      description: "As a finder, earn reward points and build your reputation in the community for your helpful actions.",
      icon: <FaGift className="text-indigo-400 text-2xl" />,
      features: [
        "Earn points for successful returns",
        "Build community reputation",
        "Get achievement badges",
        "Redeem rewards"
      ],
      color: "indigo"
    }
  ];

  const features = [
    {
      icon: <FaShieldAlt className="text-green-400" />,
      title: "Secure & Private",
      description: "Your personal information is protected. Share only what you're comfortable with."
    },
    {
      icon: <FaStar className="text-yellow-400" />,
      title: "Trust Building",
      description: "Build reputation through verified returns and community feedback."
    },
    {
      icon: <FaBell className="text-blue-400" />,
      title: "Instant Notifications",
      description: "Get real-time alerts when potential matches are found."
    },
    {
      icon: <FaMapMarkerAlt className="text-red-400" />,
      title: "Location Based",
      description: "Find items near you with our advanced location filtering."
    }
  ];

  const stats = [
    { number: "10K+", label: "Items Reunited" },
    { number: "95%", label: "Success Rate" },
    { number: "24/7", label: "Active Support" },
    { number: "50+", label: "Cities Covered" }
  ];

  const faqs = [
    {
      question: "How do I know if my item has been found?",
      answer: "You'll receive instant notifications when potential matches are found. You can also check your dashboard regularly."
    },
    {
      question: "Is there a cost to use the service?",
      answer: "No, our basic service is completely free. We believe in helping people without charging fees."
    },
    {
      question: "How are reward points calculated?",
      answer: "Points are awarded based on item value, return complexity, and user feedback. Higher value items earn more points."
    },
    {
      question: "What if someone claims my item falsely?",
      answer: "We have a verification process including photo proof, location data, and detailed descriptions to prevent false claims."
    }
  ];

  return (
    <div className="relative min-h-screen bg-gray-900 pt-32 px-4">

      <div className="absolute inset-0 bg-cover bg-center bg-fixed" style={{ backgroundImage: "url('/images/authbg.jpg')" }}>
         <div className="absolute inset-0 bg-black/70" />

      </div>

      <div className="relative z-10 max-w-6xl mx-auto">

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            How <span className="text-blue-400">Lost & Found</span> Works
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Reuniting lost items with their owners through our secure and efficient platform. 
            Join thousands of successful reunions in just a few simple steps.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <div className="text-3xl md:text-4xl font-bold text-blue-400 mb-2">{stat.number}</div>
              <div className="text-gray-400 text-sm md:text-base">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <div key={step.id} className="bg-gray-800 rounded-xl cursor-pointer shadow-lg p-6 border border-gray-700 hover:border-blue-500 transition-transform duration-300 hover:-translate-y-1 relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center border-2 border-blue-500">
                  {step.icon}
                </div>
                <div className="text-2xl font-bold text-gray-400">0{step.id}</div>
              </div>

              <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-gray-400 mb-4">{step.description}</p>

              <ul className="space-y-2">
                {step.features.map((feature, i) => (
                  <li key={i} className="flex items-center text-sm text-gray-300">
                    <FiCheck className="text-blue-400 mr-2" />
                    {feature}
                  </li>
                ))}
              </ul>

              {index < steps.length - 1 && (
                <div className="hidden xl:block absolute top-1/2 -right-4 transform translate-x-full -translate-y-1/2">
                  <FiArrowRight className="text-gray-600 text-2xl" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 mb-12 border border-gray-700">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Why Choose Our Platform?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="text-center p-4">
                <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center mx-auto mb-4 border border-gray-600 text-2xl">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-8 border border-blue-500 mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-blue-100 text-lg mb-6 max-w-2xl mx-auto">
            Join our community today and help reunite lost items with their owners. Every item returned makes someone's day better.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={()=>navigate("/lost")} className="bg-white cursor-pointer text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200">
              Report Lost Item
            </button>
            <button onClick={()=>navigate("/found")} className="border cursor-pointer border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors duration-200">
              Report Found Item
            </button>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-gray-800 rounded-lg border border-gray-700">
                <AccordionTrigger className="text-white px-4 py-3 w-full text-left flex justify-between items-center">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400 px-4 py-3">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

      </div>
    </div>
  );
};

export default HowItWorks;
