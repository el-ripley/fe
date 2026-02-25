import { Star } from "lucide-react";

export default function Proof() {
  return (
    <section id="proof" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
      <div className="max-w-5xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center mb-12">
          <div>
            <div className="text-3xl md:text-4xl font-bold text-white mb-1">63%</div>
            <div className="text-blue-100 text-sm">routine questions handled by AI</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-white mb-1">~70%</div>
            <div className="text-blue-100 text-sm">time saved per week</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-white mb-1">3–5x</div>
            <div className="text-blue-100 text-sm">reply productivity</div>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-bold text-white mb-1">98%</div>
            <div className="text-blue-100 text-sm">team satisfaction</div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/10 backdrop-blur rounded-xl p-5 text-white">
            <div className="flex text-yellow-300 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-blue-50 italic mb-3">
              &ldquo;Finally, an AI tool that supports me instead of replacing me. I handle 3x more customers with less stress. It learns from me and gets better every day.&rdquo;
            </p>
            <p className="text-xs text-blue-200">— Sarah M., Fanpage CS</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-xl p-5 text-white">
            <div className="flex text-yellow-300 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-blue-50 italic mb-3">
              &ldquo;The AI sometimes suggests replies I never thought of — like a writing partner. Customer satisfaction scores have never been higher.&rdquo;
            </p>
            <p className="text-xs text-blue-200">— James L., Support Team Lead</p>
          </div>
        </div>
      </div>
    </section>
  );
}
