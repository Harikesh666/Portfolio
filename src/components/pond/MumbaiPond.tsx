import { Pond } from "./Pond";

/** The home pond: lit by Mumbai's time of day, with koi that come to visitors. */
export function MumbaiPond() {
    return (
        <Pond
            caption={
                <>
                    <span className="max-[440px]:hidden">Tap to feed the koi. The light follows my local time in Mumbai.</span>
                    <span className="min-[440px]:hidden text-xs">Tap to feed the koi. Light follows Mumbai time.</span>
                </>
            }
            description="A koi pond lit by the current time of day in Mumbai: bright by day, golden at dusk, and moonlit at night. The koi gather near the pointer and come to food when the pond is tapped."
            mode="garden"
        />
    );
}
