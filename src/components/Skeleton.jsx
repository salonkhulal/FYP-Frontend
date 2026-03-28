import { IoSearchOutline } from "react-icons/io5"

const AppSkeleton = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-900 overflow-hidden relative">
            
            <div className="fixed inset-0 flex items-center justify-center z-50">
                <div className="relative">
                    <div className="absolute inset-0 bg-white/10 blur-2xl animate-pulse rounded-full"></div>
                    <img 
                        src="/images/logo.png" 
                        alt="SmartFinder Logo" 
                        className="w-32 h-32 md:w-48 md:h-48 animate-pulse relative z-10"
                    />
                </div>
            </div>

            <div className="opacity-20">
                <div className="fixed top-0 left-0 right-0 z-40">
                    <div className="flex flex-row justify-between items-center w-full h-fit py-4 px-8 md:px-16 lg:px-70 backdrop-blur-md bg-blue-800/60 border border-blue-700/20">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-600/80 rounded-lg backdrop-blur-sm">
                                <IoSearchOutline size={28} color="white" />
                            </div>
                            <div className="h-6 w-32 bg-white/20 rounded animate-pulse"></div>
                        </div>

                        <div className="hidden md:flex gap-12">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="h-4 w-20 bg-white/20 rounded animate-pulse"></div>
                            ))}
                        </div>

                        <div className="hidden md:block">
                            <div className="h-10 w-24 bg-white/20 rounded-lg animate-pulse"></div>
                        </div>

                        <div className="md:hidden">
                            <div className="h-8 w-8 bg-white/20 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>

                <div className="pt-24 px-8 md:px-16 lg:px-70">
                    <div className="max-w-6xl mx-auto mb-16">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            <div className="flex-1 space-y-6">
                                <div className="h-12 w-3/4 bg-white/10 rounded-lg animate-pulse"></div>
                                <div className="h-4 w-full bg-white/10 rounded animate-pulse"></div>
                                <div className="h-4 w-2/3 bg-white/10 rounded animate-pulse"></div>
                                <div className="flex gap-4 pt-4">
                                    <div className="h-12 w-32 bg-blue-500/30 rounded-lg animate-pulse"></div>
                                    <div className="h-12 w-32 bg-white/10 rounded-lg animate-pulse"></div>
                                </div>
                            </div>

                            <div className="flex-1">
                                <div className="h-64 md:h-80 w-full bg-white/10 rounded-xl animate-pulse"></div>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto mb-16">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
                                    <div className="h-8 w-16 bg-white/10 rounded-lg animate-pulse mx-auto mb-2"></div>
                                    <div className="h-4 w-24 bg-white/10 rounded animate-pulse mx-auto"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto mb-16">
                        <div className="h-8 w-48 bg-white/10 rounded-lg animate-pulse mb-8"></div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                                <div key={item} className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50">
                                    <div className="h-48 bg-white/10 animate-pulse"></div>
                                    <div className="p-4 space-y-3">
                                        <div className="h-5 w-3/4 bg-white/10 rounded animate-pulse"></div>
                                        <div className="h-3 w-full bg-white/10 rounded animate-pulse"></div>
                                        <div className="h-3 w-2/3 bg-white/10 rounded animate-pulse"></div>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <div className="h-6 w-6 bg-white/10 rounded-full animate-pulse"></div>
                                                <div className="h-3 w-16 bg-white/10 rounded animate-pulse"></div>
                                            </div>
                                            <div className="h-6 w-16 bg-blue-500/30 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto mb-16">
                        <div className="h-8 w-64 bg-white/10 rounded-lg animate-pulse mx-auto mb-12"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
                                    <div className="h-12 w-12 bg-white/10 rounded-full animate-pulse mb-4"></div>
                                    <div className="h-5 w-32 bg-white/10 rounded animate-pulse mb-2"></div>
                                    <div className="h-3 w-full bg-white/10 rounded animate-pulse mb-1"></div>
                                    <div className="h-3 w-2/3 bg-white/10 rounded animate-pulse"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto mt-16 pt-8 border-t border-white/10">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <div className="flex items-center gap-3 mb-6 md:mb-0">
                                <div className="p-2 bg-blue-600/80 rounded-lg">
                                    <IoSearchOutline size={24} color="white" />
                                </div>
                                <div className="h-5 w-24 bg-white/10 rounded animate-pulse"></div>
                            </div>
                            <div className="flex gap-6">
                                {[1, 2, 3, 4].map((item) => (
                                    <div key={item} className="h-4 w-16 bg-white/10 rounded animate-pulse"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AppSkeleton