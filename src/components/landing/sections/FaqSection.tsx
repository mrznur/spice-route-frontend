
'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const questions = [
  {
    question: 'How does SpiceRoute collect customer feedback?',
    answer:
      'Customers scan a restaurant table QR code to open a feedback form in their browser. They can rate their visit and leave an optional comment. Responses are then available in the restaurant dashboard.',
  },
  {
    question: 'Do customers need to install an app or create an account?',
    answer:
      'No. Customers can open the feedback form directly in their browser after scanning the QR code. They do not need to install a separate app or sign in.',
  },
  {
    question: 'Which languages does the feedback form support?',
    answer:
      'The public feedback experience supports English, Bengali, and Banglish, helping restaurants collect feedback from a wider range of guests.',
  },
  {
    question: 'Can I manage multiple restaurant branches?',
    answer:
      'Yes. SpiceRoute supports multi-branch management so restaurant owners can organize their branches and review feedback in a centralized dashboard.',
  },
  {
    question: 'Can I give my staff access without sharing my owner account?',
    answer:
      'Yes. You can manage staff access through manager accounts. Manager permissions are scoped to their assigned branch rather than providing unrestricted access to the entire restaurant account.',
  },
  {
    question: 'How do AI summaries help my restaurant?',
    answer:
      'When AI summaries are enabled, they help organize guest feedback into sentiment, positive findings, recurring complaints, and suggested improvements. Availability depends on the applicable plan and usage limits.',
  },
  {
    question: 'Which plan should I choose?',
    answer:
      'Choose the plan that matches your restaurant’s needs and expected usage. You can review the available Starter, Growth, and Enterprise options in the pricing section. Plan features and usage limits depend on the selected plan.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const instanceId = useId();

  return (
    <section
      id="faq"
      className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20 lg:py-24"
    >

      <div className="relative z-10 mx-auto max-w-[900px] px-5 sm:px-8">
        {/* Section heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#555555]">
            FAQ
          </p>

          <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
            Frequently asked questions.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#333333] sm:text-base">
            Everything you need to know about collecting guest feedback
            and managing your restaurant with SpiceRoute.
          </p>
        </div>

        {/* FAQ accordion */}
        <div className="border-y border-[#AFAFAF] bg-white">
          {questions.map((item, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${instanceId}-faq-trigger-${index}`;
            const answerId = `${instanceId}-faq-answer-${index}`;

            return (
              <div
                key={item.question}
                className="border-b border-[#AFAFAF] last:border-b-0"
              >
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    className="group flex w-full items-center justify-between gap-5 px-4 py-5 text-left transition-colors hover:bg-[#F8F8F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#53A548] sm:px-6 sm:py-6"
                  >
                    <span className="flex min-w-0 items-start gap-4">
                      <span className="mt-0.5 hidden w-5 shrink-0 font-mono text-[11px] tabular-nums text-[#999999] sm:block">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span
                        className={`text-sm font-semibold leading-6 transition-colors sm:text-base ${
                          isOpen
                            ? 'text-[#53A548]'
                            : 'text-[#111111] group-hover:text-[#333333]'
                        }`}
                      >
                        {item.question}
                      </span>
                    </span>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                        isOpen
                          ? 'border-[#53A548] bg-[#F2F2F2] text-[#53A548]'
                          : 'border-[#AFAFAF] bg-white text-[#555555] group-hover:border-[#53A548]'
                      }`}
                    >
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={`transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={triggerId}
                  hidden={!isOpen}
                >
                  <div className="pb-5 pl-4 pr-14 sm:pb-6 sm:pl-[3.75rem] sm:pr-16">
                    <p className="max-w-2xl text-sm leading-7 text-[#555555]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Closing note */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-[#666666]">
          <span>Still have questions?</span>
          <span className="font-medium text-[#53A548]">
            We’re here to help.
          </span>
        </div>
      </div>
    </section>
  );
}
