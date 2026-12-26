import { AppDemo } from "@/components/AppDemo";
import { EyeLens } from "@/components/EyeLens";
import { Bulbul, Check, Down } from "@/components/Icons";
import { Photo, type PhotoName } from "@/components/Photo";
import { Shot } from "@/components/Shot";
import { Trial } from "@/components/Trial";
import { release, site } from "@/lib/site";

// The second and third sit side by side on a phone (site.css).
const SPECIES: { photo: PhotoName; name: string; latin: string; alt: string }[] = [
  { photo: "roller-8", name: "Lilac-breasted roller", latin: "Coracias caudatus", alt: "A lilac-breasted roller on a thin twig, its wings bright blue" },
  { photo: "plains-1", name: "Plains zebra", latin: "Equus quagga", alt: "Two plains zebras in low sun, the near one facing the camera" },
  { photo: "leopard-3", name: "Leopard", latin: "Panthera pardus", alt: "A leopard lying in the fork of a tree, looking straight at the camera" },
  { photo: "flamingos-6", name: "Lesser flamingo", latin: "Phoeniconaias minor", alt: "Lesser flamingos splashing in shallow water with their wings raised" },
];

/** What stands under the opening, in the maker's words. Two of them lead to the help page that backs them. */
const NOTES: [note: string, help?: string][] = [["Free"], ["No account"], ["Privacy first", "/docs/more/privacy/"], ["Works offline", "/docs/start/install/"]];

// Every feature below is in the released app named in lib/site.ts: check them again when the version changes.
// Three to a section: the rest is in the help, which each section links to.
type Feature = [title: string, text: React.ReactNode];

// The speed is the engine's measured rate, rounded.
// Publish the round figure only, never the machine it was measured on.
const TIME: Feature[] = [
  ["Skip the blurry ones", "Choose how sharp a frame must be against its burst’s best. Softer ones are already set aside when you open a burst, each marked with its reason."],
  ["The sharpest eye comes first", <>Each burst opens on its best photo, so you can stop playing spot the difference. <kbd>Z</kbd> shows that eye at full size.</>],
  ["One key per burst", <>Press <kbd>Enter</kbd> and the whole burst is sorted. <kbd>Shift</kbd> <kbd>K</kbd> keeps the photo you prefer and rejects the others. <kbd>Ctrl</kbd> <kbd>Z</kbd> takes a decision back.</>],
];

// "Event" is the app's word for one outing's photos (help/card/events.md).
const SPACE: Feature[] = [
  ["Find your heaviest events", "An event is one outing’s photos. Each one shows how many of its gigabytes are rejects, and the worst are listed first."],
  ["Delete the rejects in one go", "One button moves an event’s rejects into a single folder. Press Keep on any photo there to bring it back, then delete the folder when you are sure."],
  ["Will the next card fit?", "You see the space that will be left before anything copies. If the card is too big, Pickadee offers to import what fits."],
];

// What the app does to a card: pickadee-desktop crates/pickadee-ingest/src/clear.rs and copy.rs.
// The first two steps show the app's panel at that moment; the third holds what makes clearing safe.
const STEPS: [title: string, text: string, alt?: string][] = [
  ["Insert the card", "Pickadee sees it and counts what is new.", "Pickadee’s import panel: a card with 1,184 new photos, split by day, and the room left on the disk"],
  ["Import", "Each copy is read back and compared with the card’s file.", "The import running: 780 of 1,184 photos copied, 240 analysed, 8 minutes left"],
  ["Back in the camera", "The checked photos are cleared from the card. Eject it and it is ready for the next 3,000."],
];

const CARD: Feature[] = [
  ["Checked twice", "Nothing leaves the card until your copy has been read back in full and matches the original."],
  ["A bad copy clears nothing", "If a copy fails or you cancel part-way, your card stays as it was. Photos you protected in the camera always stay."],
  ["An import only adds files", "Nothing in your library is deleted, and a camera file is never changed or renamed. You can also leave the card as it is."],
];

const FIND: Feature[] = [
  ["The name is saved with the photo", "Each name is saved as a keyword beside the raw, so your editor and your catalogue can search it too."],
  ["Find the photo you remember", <>Press <kbd>Ctrl</kbd> <kbd>K</kbd> and type an animal, or a scene such as “bird with a fish”.</>],
  ["Spot the threatened species", "Animals listed as vulnerable or worse are flagged while you cull."],
];

// pickadee-desktop ui/src/views/LifeList.svelte and crates/pickadee-engine/species_packs.json (83 packs).
const LIFE: Feature[] = [
  ["See what is left to find", "Switch between the species you have and the ones still missing in a country or in the whole world."],
  ["83 packs to complete", "Collect every kingfisher or every wild cat. Finish a pack for one country, then for the whole world."],
  ["Keep every first sighting", "Each species has a page with the day you first saw it and how to tell it apart. Search in English, French, Chinese or pinyin."],
];

function Facts({ items, className }: { items: Feature[]; className: string }) {
  return (
    <dl className={className}>
      {items.map(([title, text]) => (
        <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
      ))}
    </dl>
  );
}

/** A section's three features, and the help pages that hold the rest. */
function Features({ items, more }: { items: Feature[]; more?: [title: string, page: string][] }) {
  return (
    <>
      <Facts items={items} className="gains wrap" />
      {more && <p className="more wrap">{more.map(([title, page]) => <a key={page} href={page}>{title}</a>)}</p>}
    </>
  );
}

export default function Home() {
  return (
    <>
      <header className="bar">
        <a className="bar__home" href="#top"><span className="tile"><Bulbul /></span>Pickadee</a>
        <nav aria-label="Main">
          <a href="#features">Features</a>
          <a href="#try">Try it</a>
          <a href="/docs/">Help</a>
          <a href={site.github}>Source</a>
          <a href={site.contact}>Contact</a>
        </nav>
        <a className="button button--small" href="#download">{release.live ? "Download" : "Coming soon"}</a>
      </header>

      <main id="main">
        <section className="open" id="top">
          <div className="open__pitch">
            <h1>Pick the <em>best</em>.<br />Delete the rest.</h1>
            <p>You come home with 3,000 wildlife photos. You import them, get a coffee, and Pickadee has already picked the best ones. You delete the rest and get your precious storage back.</p>
            <div className="actions">
              {release.live ? (
                <a className="button" href={release.url}><Down />Download for Windows</a>
              ) : (
                <a className="button" href="#try">Try it here</a>
              )}
              <a className="link" href={release.live ? "#try" : "#download"}>{release.live ? "Try it here first" : "Watch for the Windows release"}</a>
            </div>
            <ul className="open__notes">
              {NOTES.map(([note, help]) => <li key={note}><Check size={15} />{help ? <a href={help}>{note}</a> : note}</li>)}
            </ul>
          </div>
          <Shot name="cull" width={1200} height={750} shown="(min-width: 1340px) 1200px, 94vw" alt="Pickadee’s Cull screen, in the event Morning at the lake: a mallard coming in to land fills the photo, with a frame around it, its name, and its eye marked as sharp. Under it are the kept frames of the burst and one soft one set aside" eager open />
        </section>

        <section className="time" id="features">
          <div className="wrap split">
            <h2>3,000 photos, sorted in about <em>half an hour</em>.</h2>
            <p>Each photo is checked for focus and exposure, and you can start culling before the last one is done. That speed is with a graphics card. Without one it takes longer, so make it a large coffee.</p>
          </div>
          <Features items={TIME} more={[["How do I cull a burst?", "/docs/cull/burst/"], ["How do I send my keepers to my editor?", "/docs/cull/export/"]]} />
        </section>

        <section className="eye" id="eye">
          <EyeLens />
          <div className="eye__text">
            <h2>Is the eye <em>sharp</em>?</h2>
            <p>Pickadee finds a bird&rsquo;s eye and measures how sharp it is. One key shows you that spot of the raw at full size. For other animals it measures the whole animal, or the eye you mark yourself.</p>
            <p>It judges focus and exposure. A shut eye or an animal cut off by the frame is yours to judge. <a href="/docs/cull/sharpness/">How does Pickadee judge sharpness?</a></p>
          </div>
        </section>

        <section className="demo" id="try">
          <AppDemo />
          <Trial />
        </section>

        <section className="space" id="space">
          <div className="wrap split">
            <h2>A day of bursts is <em>150&nbsp;GB</em>. Most of it is rejects.</h2>
            <p>That is 3,000 raw files at 50 MB each. If you keep one frame in six, 125 GB of it is frames you will never open again. In this economy, who can afford to store blurry ducks?</p>
          </div>
          <div className="wrap">
            <div className="weigh" role="img" aria-label="3,000 photos at 50 MB each: 25 GB to keep and 125 GB of rejects">
              <p className="weigh__keep"><span /><b>25 GB</b> to keep</p>
              <p className="weigh__reject"><span /><b>125 GB</b> you can get back</p>
            </div>
          </div>
          <Features items={SPACE} more={[["Where do rejected photos go, and how do I get one back?", "/docs/space/rejects-folder/"], ["How do I cull video clips?", "/docs/cull/videos/"]]} />
        </section>

        <section className="card" id="card">
          <div className="wrap">
            <h2>Import a card and put it <em>straight back</em> in the camera.</h2>
            <ol className="steps">
              {STEPS.map(([title, text, alt], i) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {alt ? (
                    <Shot name={`card-${i + 1}`} alt={alt} width={480} height={716} shown="(min-width: 761px) 30vw, 90vw" />
                  ) : (
                    <div className="steps__safe">
                      <Facts items={CARD} className="gains" />
                      <p>Clearing the card is on when you install Pickadee, and you can turn it off. Once a card is cleared, your library holds the only copy, so keep a backup. <a href="/docs/card/safety/">Is it safe to let Pickadee clear my card?</a></p>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="species" id="species">
          <div className="wrap split">
            <h2>It <em>names</em> what you saw</h2>
            <p>Pickadee names birds, mammals, reptiles, amphibians and dragonflies, and shows each name in English, French or Chinese.</p>
          </div>
          <ul className="wall">
            {SPECIES.map((s, i) => (
              <li key={s.photo}>
                <Photo name={s.photo} alt={s.alt} shown={i === 1 || i === 2 ? "(min-width: 2400px) 1200px, 50vw" : "(min-width: 2400px) 1200px, (min-width: 761px) 50vw, 100vw"} />
                <p><b>{s.name}</b> <i lang="la">{s.latin}</i></p>
              </li>
            ))}
          </ul>
          <Features items={FIND} />
        </section>

        <section className="life" id="life-list">
          <div className="wrap split">
            <h2>A life list made from <em>your photos</em></h2>
            <p>Every species Pickadee names in your photos joins your list without you typing anything.</p>
          </div>
          <div className="wrap"><Shot name="lifelist" width={1200} height={750} shown="(min-width: 1340px) 1200px, 94vw" alt="Pickadee’s life list: 20 species seen, each with its photo and its names in three languages" open /></div>
          <Features items={LIFE} />
        </section>

        <section className="download" id="download">
          <div className="wrap download__grid">
            <div>
              <h2>{release.live ? "Pickadee for Windows" : "Pickadee for Windows is coming soon"}</h2>
              <p>Free and open source. Your photos are analysed on your computer and <a href="/docs/more/privacy/">never sent anywhere</a>.</p>
              {release.live ? (
                <>
                  <a className="button button--dark" href={release.url}><Down />Download Pickadee {release.version}</a>
                  <p className="download__note">It updates itself after the first install. Windows may say it &ldquo;protected your PC&rdquo;, because the installer isn&rsquo;t signed yet. Choose <b>More info</b>, then <b>Run anyway</b>.</p>
                </>
              ) : (
                <>
                  <a className="button button--dark" href={site.releases}>Watch for the release on GitHub</a>
                  <p className="download__note">On that page, choose <b>Watch</b>, <b>Custom</b>, then <b>Releases</b>, and GitHub emails you when it is out. Without an account, follow the <a href={`${site.releases}.atom`}>release feed</a>.</p>
                </>
              )}
              <p className="download__note">It opens Sony ARW, Nikon NEF and DNG raw files, JPG and HEIF photos. <a href="/docs/start/files/">Which files does Pickadee open?</a></p>
            </div>
            <Bulbul className="download__bird" />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>All photos by Pickadee&rsquo;s maker.</p>
          <p><a href="/docs/">Help</a><a href={site.contact}>Contact</a><a href={site.github}>GitHub</a><span>AGPL-3.0</span></p>
        </div>
      </footer>
    </>
  );
}
