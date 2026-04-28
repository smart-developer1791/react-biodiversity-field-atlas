import { TerminalSquare } from 'lucide-react'

type EndpointStackProps = {
  speciesUrl: string
  occurrenceUrl: string
}

export default function EndpointStack({ speciesUrl, occurrenceUrl }: EndpointStackProps) {
  return (
    <section className="min-w-0 border border-[#344631] bg-[#172018] p-4 text-[#f7f1e6]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase text-[#f6b66e]">Live requests</p>
          <h2 className="mt-2 text-2xl font-black text-[#f7f1e6]">GBIF endpoints</h2>
        </div>
        <TerminalSquare className="size-5 text-[#9dd97a]" aria-hidden="true" />
      </div>

      <div className="mt-4 grid gap-3">
        {[speciesUrl, occurrenceUrl].map((url) => (
          <a
            className="block break-all border border-[#344631] bg-[#101510] p-3 font-mono text-xs leading-5 text-[#9dd97a] hover:border-[#f6b66e] hover:text-[#f6b66e]"
            href={url}
            key={url}
            target="_blank"
            rel="noreferrer"
          >
            {url}
          </a>
        ))}
      </div>
    </section>
  )
}
