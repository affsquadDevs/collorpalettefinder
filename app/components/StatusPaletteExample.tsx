import { Link } from "@/i18n/navigation";
import { contrastRatio, formatContrastRatio } from "@/app/lib/colorUtils";
import { statusExamples } from "@/app/lib/paletteExamples";

export default function StatusPaletteExample() {
    return (
        <section className="my-10 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6" aria-labelledby="status-palette">
            <h2 id="status-palette" className="mb-3 text-xl font-bold">Worked example for a service status card</h2>
            <p className="mb-4 text-gray-700">
                Replace the red and green dots in a service list with a symbol and a status label.
                A reader can distinguish the states in grayscale, and a screen reader can read the labels.
            </p>
            <ul className="space-y-3">
                {statusExamples.map((example) => (
                    <li key={example.label}>
                        <span className="inline-block rounded px-2 py-1 font-semibold" style={{ color: example.fg, background: example.bg }}>
                            {example.cue}
                        </span>
                        <span className="ml-2 text-sm text-gray-700">
                            <code>{example.fg}</code> on <code>{example.bg}</code> · {formatContrastRatio(contrastRatio(example.fg, example.bg))}
                        </span>
                    </li>
                ))}
            </ul>
            <p className="mt-4 text-gray-700">
                Both pairs exceed 4.5:1 for normal text. Switch the mockup to grayscale and cover the
                symbols to check that the words still communicate each state. Repeat with the words covered
                to check whether the symbols are distinguishable.
            </p>
            <p className="mt-3">
                <Link href="/color-palette-generator#contrast-checker" className="text-blue-700 underline">Test the status colors in the checker</Link>
                {" · "}
                <Link href="/blog/wcag-contrast-ratios-explained" className="text-blue-700 underline">Read the WCAG contrast guide</Link>
            </p>
        </section>
    );
}
