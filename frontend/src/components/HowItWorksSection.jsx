import { Link } from 'react-router-dom';
import Tilt from './Tilt';

const TENANT_STEPS = [
  'Pick a city and tap a glowing sector, or search by budget.',
  'Check the photos, electricity charges and house rules.',
  'Log in to call or WhatsApp the owner yourself.',
];

const OWNER_STEPS = [
  'Add photos, rent and your house rules.',
  'An admin reviews the listing before it goes live.',
  'Tenants contact you directly. Mark it rented when it goes.',
];

function Panel({ title, steps, to, action, className, buttonClass }) {
  return (
    <Tilt className="reveal h-full">
      <div className={`h-full rounded-[2rem] p-7 sm:p-10 flex flex-col items-start ${className}`}>
        <h2 className="text-3xl sm:text-4xl font-bold">{title}</h2>
        <ol className="mt-8 mb-10 space-y-5">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-5 text-lg">
              <span className="font-display text-2xl leading-7 font-bold w-5 flex-shrink-0">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <Link to={to} className={`mt-auto px-6 py-3.5 rounded-full font-semibold transition-colors ${buttonClass}`}>{action}</Link>
      </div>
    </Tilt>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 grid md:grid-cols-2 gap-6">
      <Panel
        title="Looking for a home"
        steps={TENANT_STEPS}
        to="/properties"
        action="Browse all homes"
        className="bg-white"
        buttonClass="bg-stone-900 text-white hover:bg-stone-700"
      />
      <Panel
        title="Renting one out"
        steps={OWNER_STEPS}
        to="/post-property"
        action="Post your property"
        className="bg-brand-700 text-white"
        buttonClass="bg-lamp text-stone-900 hover:bg-white"
      />
    </section>
  );
}

export default HowItWorksSection;
