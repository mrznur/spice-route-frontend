import {
  ArrowRight,
  MessageSquare,
  Star,
} from 'lucide-react';

export function FeedbackPhone() {
  return (
    <div className="w-[180px] rounded-[25px] border-[5px] border-[#111111] bg-[#111111] p-1 shadow-[0_16px_38px_rgba(41,38,56,0.13)] sm:w-[207px] sm:rounded-[27px] lg:w-[234px]">
      <div className="overflow-hidden rounded-[19px] bg-white">
        <div className="flex justify-center bg-[#F7F6F9] py-2">
          <div className="h-1.5 w-11 rounded-full bg-[#D7D5DE]" />
        </div>

        <div className="px-3 pb-3 pt-2.5 sm:px-3.5 sm:pb-4 sm:pt-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-tight text-black">
              SpiceRoute
            </span>
            <span className="rounded-full bg-[#E8E8E8] px-2 py-1 text-[7px] text-[#333333]">
              English
            </span>
          </div>

          <div className="mt-3 text-center sm:mt-5">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F1F1] text-[#111111] sm:h-10 sm:w-10">
              <MessageSquare size={18} strokeWidth={1.7} />
            </div>

            <h3 className="mt-2 text-[13px] font-bold leading-tight text-[#111111] sm:mt-3 sm:text-[14px]">
              How was your visit?
            </h3>

            <p className="mt-1 text-[8px] leading-4 text-[#333333] sm:mt-1.5 sm:text-[9px]">
              We would love to hear about your dining experience.
            </p>
          </div>

          <div className="mt-3 rounded-xl bg-[#F7F7F9] p-2 sm:mt-4 sm:p-2.5">
            <p className="text-center text-[9px] font-semibold text-[#333333]">
              Rate your experience
            </p>

            <div className="mt-2 flex justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill="#D49B43"
                  stroke="#D49B43"
                  strokeWidth={1.5}
                />
              ))}
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-[#AFAFAF] px-2.5 py-2 sm:mt-2.5 sm:py-2.5">
            <p className="text-[8px] font-medium text-[#333333]">
              Tell us more (optional)
            </p>
            <div className="mt-1.5 h-6 rounded-lg bg-[#F7F7F9] sm:mt-2 sm:h-7" />
            <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-[#F0EFF3] sm:mt-2" />
          </div>

          <div className="mt-2.5 flex h-8 items-center justify-center rounded-lg bg-[#53A548] text-[9px] font-semibold text-white sm:mt-3 sm:h-9">
            Submit feedback <ArrowRight size={11} className="ml-1.5" />
          </div>

          <p className="mt-2 text-center text-[7px] text-[#A09EAA]">
            Your feedback helps us improve.
          </p>
        </div>
      </div>
    </div>
  );
}
