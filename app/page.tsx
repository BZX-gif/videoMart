import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clapperboard, Gamepad2, ShieldCheck } from 'lucide-react';
import { getApprovedListings } from '@/lib/marketplace';
import { ListingGrid } from '@/components/listing-grid';

const principles = [
  ['01', 'Find the frame', 'Browse original gaming footage from independent creators.'],
  ['02', 'Know the terms', 'Understand what a licence lets you do before you inquire.'],
  ['03', 'Make it yours', 'Build your edit, give credit, and make something new.'],
];

export default async function Home() {
  const { listings, configured, failed } = await getApprovedListings();

  return <div className="vy-home">
    <section className="vh-hero">
      <div className="vh-hero-grid">
        <div className="vh-copy">
          <div className="vh-eyebrow"><span /> A NEW KIND OF CREATOR EXCHANGE <span className="vh-eyebrow-id">V / 001</span></div>
          <h1>The game is<br />only half the<br /><em>story.</em></h1>
          <p>Find original gaming footage made by creators. License it with clarity. Turn it into something only you could make.</p>
          <div className="vh-actions">
            <Link href="/explore" className="vh-button vh-button-dark">Explore the exchange <ArrowRight size={17} /></Link>
            <Link href="/seller/apply" className="vh-text-cta">Put your work in play <ArrowUpRight size={17} /></Link>
          </div>
          <div className="vh-hero-note"><span><ShieldCheck size={15} /> Clear terms, before you create</span><span>Independent creators. Original footage.</span></div>
        </div>
        <figure className="vh-artwork">
          <Image src="/images/hero-kinetic.webp" alt="Sculptural film ribbon holding glimpses of three fictional game worlds" fill priority sizes="(max-width: 760px) 100vw, 58vw" className="vh-artwork-image" />
          <figcaption><span>THE VYDEORA EXCHANGE</span><span>IMAGINED WORLDS / 01</span></figcaption>
          <span className="vh-artwork-orbit" aria-hidden="true">V</span>
        </figure>
      </div>
      <div className="vh-hero-footer"><span>ORIGINAL CONTENT, DIRECT FROM CREATORS</span><span>SCROLL TO EXPLORE <ArrowDownRight size={14} /></span></div>
    </section>

    <section className="vh-manifesto" aria-label="Our marketplace promise">
      <span className="vh-manifesto-index">A BETTER WAY TO MAKE</span>
      <p>Not another content dump.<br /><em>A better starting point.</em></p>
      <span className="vh-manifesto-sign">VYDEORA <span>✳</span></span>
    </section>

    <section className="vh-platforms" id="platforms">
      <div className="vh-section-heading">
        <div><span className="vh-kicker">01 / PICK YOUR PLAYGROUND</span><h2>One source.<br /><em>Infinite edits.</em></h2></div>
        <p>Original gaming moments for the platforms where your ideas live.</p>
      </div>
      <div className="vh-platform-grid">
        <Link href="/explore?platform=youtube" className="vh-platform vh-platform-wide">
          <Image src="/images/game-world.webp" alt="Concept artwork of a moonlit observatory in a fictional adventure game" fill sizes="(max-width: 700px) 100vw, 60vw" className="vh-platform-image" />
          <div className="vh-platform-shade" />
          <span className="vh-platform-number">01 / VIDEO</span>
          <div className="vh-platform-copy"><span className="vh-platform-label"><Clapperboard size={14} /> LONG FORM + SHORTS</span><h3>YouTube</h3><p>Big worlds. Small moments. Find footage for both.</p></div>
          <span className="vh-circle-arrow"><ArrowUpRight size={19} /></span>
        </Link>
        <Link href="/explore?platform=instagram" className="vh-platform vh-platform-tall">
          <Image src="/images/creator-workflow.webp" alt="A creator arranging original gaming frames on a print sheet beside a phone" fill sizes="(max-width: 700px) 100vw, 42vw" className="vh-platform-image" />
          <div className="vh-platform-shade" />
          <span className="vh-platform-number">02 / SOCIAL</span>
          <div className="vh-platform-copy"><span className="vh-platform-label"><Gamepad2 size={14} /> REELS + EDITS</span><h3>Instagram</h3><p>Make a moment move at scroll speed.</p></div>
          <span className="vh-circle-arrow"><ArrowUpRight size={19} /></span>
        </Link>
      </div>
      <div className="vh-platform-foot"><span>MORE FORMATS, MORE WORLDS</span><Link href="/explore">Explore all content <ArrowRight size={15} /></Link></div>
    </section>

    <section className="vh-library" id="exchange">
      <div className="vh-library-top"><div><span className="vh-kicker">02 / THE EXCHANGE</span><h2>Find your<br /><em>first frame.</em></h2></div><p>Browse the work. Read the licence. Reach out to the creator.</p></div>
      {listings.length ? <ListingGrid listings={listings.slice(0, 6)} /> : <div className="vh-empty-library">
        <div className="vh-empty-number">{failed ? '—' : '01'}</div>
        <div className="vh-empty-copy"><span className="vh-kicker">{failed ? 'TEMPORARY PAUSE' : 'THE FIRST DROP IS COMING'}</span><h3>{failed ? 'The exchange is taking a breath.' : 'Every great library starts with one frame.'}</h3><p>{failed ? 'We couldn’t load the marketplace right now. Give it another moment.' : configured ? 'Bring your original gaming footage to a place built for creators and the people who make with them.' : 'Creator listings will appear here as the marketplace opens.'}</p><Link href="/seller/apply" className="vh-text-cta">Apply to share your work <ArrowUpRight size={16} /></Link></div>
      </div>}
    </section>

    <section className="vh-process">
      <div className="vh-process-head"><span className="vh-kicker">03 / A SIMPLE CREATIVE LOOP</span><h2>From <em>play</em><br />to premiere.</h2><p>Good footage is only the beginning. Here’s how the exchange gets you from one to the other.</p></div>
      <div className="vh-process-list">{principles.map(([index, title, description]) => <article className="vh-process-row" key={index}><span>{index}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight size={16} /></article>)}</div>
      <Link href="/licensing" className="vh-process-link">Understand creator licensing <ArrowRight size={16} /></Link>
    </section>

    <section className="vh-pass">
      <div className="vh-pass-art"><span>VYDEORA / SHORT FORM</span><strong>30<small>SEC<br />STORIES</small></strong></div>
      <div className="vh-pass-copy"><span className="vh-kicker">IN DEVELOPMENT / GAMING SHORTS PASS</span><h2>Small clip.<br /><em>Full impact.</em></h2><p>A proposed collection of eligible gaming Shorts, made for creators who think fast and cut with purpose.</p><Link href="/shorts-pass" className="vh-button vh-button-light">Meet the Shorts Pass <ArrowRight size={16} /></Link><small>Proposed at ₹30/month. No payments are being collected.</small></div>
    </section>

    <section className="vh-last-call"><span className="vh-kicker">A NEW STORY IS WAITING</span><h2>What will you<br /><em>make of it?</em></h2><Link href="/explore" className="vh-button vh-button-dark">Find your frame <ArrowRight size={17} /></Link></section>
  </div>;
}
