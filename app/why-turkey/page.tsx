"use client";

import OptimizedVideo from "@/components/OptimizedVideo";

export default function WhyTurkeyPage() {

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#FFF8DC] to-white">
      {/* Hero Section with Video Background */}
  <div className="relative w-full h-[70vh] overflow-hidden bg-black">
        <OptimizedVideo
          src="/videos/aboutbanner.mp4"
          className="w-full h-full object-cover absolute inset-0"
          autoPlay
          loop
          muted
          playsInline
          priority={true}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-6">
          <h1 className="text-4xl md:text-6xl font-semibold">
            Why Turkey?
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            Discover why many patients consider Turkey for aesthetic, hair and dental treatment
          </p>
        </div>
      </div>

      {/* Main Content */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20">
          {/* Portrait Video (replaces portrait image) */}
          <div className="rounded-2xl overflow-hidden shadow-2xl">
            <OptimizedVideo
              src="/videos/002bane_optimized.mp4"
              className="w-full h-[420px] md:h-[520px] lg:h-[620px] object-cover object-center rounded-xl shadow-md"
              autoPlay
              loop
              muted
              playsInline
            />
          </div>

          {/* Text Content */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Medical Care in Turkey
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg">
              RevissaWay is a health tourism coordination service that works with independent medical and aesthetic clinics across Turkey. RevissaWay does not provide medical treatment directly; it acts solely as an intermediary, connecting patients with hospitals, surgical centers, and clinics that offer dental and aesthetic care.
            </p>
            <p className="text-gray-700 leading-relaxed text-lg">
              Through these partnerships, patients can access physicians, surgeons, and multidisciplinary healthcare teams, together with genuine Turkish hospitality. We aim to make every step transparent and well coordinated, from the initial consultation to your return home. Every procedure carries risks, which the treating provider will explain.
            </p>
          </div>
        </div>

        {/* New Split Section - Text Left, Image Right */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20">
          {/* Text Content - Left Side */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">
              Comprehensive Care Journey in Turkey
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Many people consider Turkey for medical tourism because of its experienced clinics, modern facilities, and hospitality.
              RevissaWay acts as your connection point — coordinating your medical travel arrangements with independent hospitals and aesthetic or dental clinics across Turkey.
            </p>
            <p className="text-gray-700 leading-relaxed mb-4">
              From your first consultation to post-treatment follow-up, every step is planned with precision and transparency. Our coordination team ensures smooth communication between you and our partner clinics, assisting with travel arrangements, accommodation options, and appointment scheduling.
            </p>
            <p className="text-gray-700 leading-relaxed">
              RevissaWay does not provide medical treatment directly. Instead, we help you contact independent medical institutions in Turkey; the treating provider is responsible for your medical care and will explain the risks and expected recovery.
            </p>
          </div>

          {/* Image - Right Side */}
          <div className="rounded-2xl overflow-hidden shadow-2xl">
            <img 
              src="/images/whyphoto.jpg" 
              alt="Medical tourism in Turkey" 
              className="w-full h-[420px] md:h-[520px] lg:h-[620px] object-cover object-center rounded-xl shadow-md"
              loading="eager"
              style={{ opacity: 1 }}
            />
          </div>
        </div>

        {/* Why RevissaWay Section */}
        <div className="bg-white border border-[#9B7E3E]/30 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Why Choose RevissaWay?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="text-3xl">✓</div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 mb-2">
                  Independent Providers
                </h4>
                <p className="text-gray-700">
                  We tell you the provider's name and location before you decide, so you can check its licences and accreditations.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-3xl">✓</div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 mb-2">
                  Full Coordination
                </h4>
                <p className="text-gray-700">
                  From consultation to recovery, we handle every detail of your medical journey.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-3xl">✓</div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 mb-2">
                  Transparent Pricing
                </h4>
                <p className="text-gray-700">
                  All-inclusive packages with no hidden fees - transfers, accommodation, and aftercare included.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-3xl">✓</div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 mb-2">
                  Dedicated Support
                </h4>
                <p className="text-gray-700">
                  Your personal coordinator is available 24/7 throughout your entire journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

