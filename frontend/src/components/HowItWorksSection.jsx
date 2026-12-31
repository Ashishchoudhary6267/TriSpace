import { Link } from 'react-router-dom';

const TENANT_STEPS = [
  'Tap a sector or search by budget.',
  'Check the photos, electricity charges and house rules.',
  'Log in to call or WhatsApp the owner yourself.',
];

const OWNER_STEPS = [
  'Add photos, rent and your house rules.',
  'An admin reviews the listing before it goes live.',
  'Tenants contact you directly. Mark it rented when it goes.',
];

function Steps({ steps }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-4 text-lg">
          <span className="font-display font-bold w-5 flex-shrink-0">{index + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 grid md:grid-cols-2">
      <div className="bg-stone-200 px-4 sm:px-6 lg:px-8 py-14 md:flex md:justify-end">
        <div className="w-full md:max-w-[36rem]">
          <h2 className="text-3xl font-bold mb-6">Looking for a home</h2>
          <Steps steps={TENANT_STEPS} />
          <Link to="/properties" className="inline-block mt-8 px-5 py-3 rounded-lg bg-stone-900 text-white font-semibold hover:bg-stone-700 transition-colors">
            Browse all homes
          </Link>
        </div>
      </div>
      <div className="bg-brand-700 text-white px-4 sm:px-6 lg:px-8 py-14">
        <div className="w-full md:max-w-[38rem] md:pl-8">
          <h2 className="text-3xl font-bold mb-6">Renting one out</h2>
          <Steps steps={OWNER_STEPS} />
          <Link to="/post-property" className="inline-block mt-8 px-5 py-3 rounded-lg bg-white text-brand-800 font-semibold hover:bg-brand-50 transition-colors">
            Post your property
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
