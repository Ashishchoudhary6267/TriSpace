import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Login from '../components/Login';
import Register from '../components/Register';
import CityStage from '../components/CityStage';
import { getAllProperties } from '../api/properties';
import { LINK } from '../utils/styles';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [isWide] = useState(() => window.matchMedia('(min-width: 64rem)').matches);
  const [properties, setProperties] = useState([]);

  // Only to light up the picture, so a failure doesn't matter here
  useEffect(() => {
    if (isWide) getAllProperties().then(setProperties).catch(() => {});
  }, [isWide]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 grid lg:grid-cols-2">
        <div className="px-4 sm:px-6 py-12 lg:py-20">
          <div className="w-full max-w-md mx-auto">
            {isLogin ? <Login /> : <Register />}
            <p className="mt-8 text-stone-700">
              {isLogin ? 'New to TriSpace?' : 'Already have an account?'}{' '}
              <button onClick={() => setIsLogin(!isLogin)} className={LINK}>
                {isLogin ? 'Create an account' : 'Log in'}
              </button>
            </p>
          </div>
        </div>
        <div aria-hidden="true" className="dusk relative hidden lg:block">
          {isWide && <CityStage properties={properties} className="absolute inset-0" />}
        </div>
      </main>
    </div>
  );
}

export default Auth;
