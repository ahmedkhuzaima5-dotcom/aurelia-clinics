interface WhatsAppPreviewProps {
  readonly message: string;
  /** Whose phone we are looking at: did they send this message or receive it? */
  readonly direction: 'sent' | 'received';
  readonly note: string;
}

/** Shows the message instead of sending it: the clinic is made up, so there is no real number behind it. */
export function WhatsAppPreview({ message, direction, note }: WhatsAppPreviewProps) {
  return (
    <figure>
      <div className="rounded-2xl bg-[#E7DFD3] p-4">
        <p
          className={`max-w-[92%] whitespace-pre-line rounded-2xl px-4 py-3 text-left text-sm leading-relaxed text-[#141514] shadow-2xs ${
            direction === 'sent' ? 'ml-auto rounded-tr-sm bg-[#DCF7C9]' : 'mr-auto rounded-tl-sm bg-white'
          }`}
        >
          {message}
        </p>
      </div>
      <figcaption className="mt-2.5 text-[13px] leading-relaxed text-[#5C605D]">{note}</figcaption>
    </figure>
  );
}
