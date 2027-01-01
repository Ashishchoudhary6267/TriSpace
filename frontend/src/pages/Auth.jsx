import { useState } from 'react';
import Navbar from '../components/Navbar';
import Login from '../components/Login';
import Register from '../components/Register';
import SectorLocator from '../components/SectorLocator';
import { LINK } from '../utils/styles';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);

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
        <div className="hidden lg:flex items-center justify-center bg-brand-700 p-16">
          <SectorLocator tileClass="bg-brand-500/60" className="w-full max-w-lg !gap-2" />
        </div>
      </main>
    </div>
  );
}

export default Auth;
