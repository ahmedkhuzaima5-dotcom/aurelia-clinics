/** Says up front that the clinic is not real. */
export function ConceptBar() {
  return (
    <p className="bg-[#121413] px-4 py-2.5 text-center text-[13px] leading-relaxed text-white/85">
      Aurelia is a made-up clinic, so bookings here go nowhere. Concept website by{' '}
      <a
        href="https://www.vortexautomations.agency/"
        className="whitespace-nowrap font-semibold text-white underline underline-offset-2"
      >
        Vortex Automations
      </a>
    </p>
  );
}
