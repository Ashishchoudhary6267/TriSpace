const STEPS = [
  { title: 'Search', description: 'Filter homes by city, type and monthly rent.' },
  { title: 'Save and compare', description: 'Keep the homes you like in your saved list.' },
  { title: 'Contact the owner', description: 'Log in to call, email or WhatsApp the owner directly.' },
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16 sm:py-20 bg-white w-full scroll-mt-20">
      <div className="w-full px-4 sm:px-6 lg:px-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">How it Works</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <p className="text-3xl font-bold text-blue-600 mb-2">{index + 1}</p>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorksSection;
