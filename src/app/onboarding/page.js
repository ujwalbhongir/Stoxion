'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

// Define the questions for the questionnaire
const questions = [
  {
    id: 'experience',
    text: 'What is your investment experience?',
    options: ['Novice', 'Beginner', 'Intermediate', 'Advanced'],
  },
  {
    id: 'goal',
    text: 'What is your primary investment goal?',
    options: ['Capital Preservation', 'Income Generation', 'Balanced Growth', 'Aggressive Growth'],
  },
  {
    id: 'horizon',
    text: 'What is your investment horizon?',
    options: ['Short-term (< 1 year)', 'Medium-term (1-5 years)', 'Long-term (5-10 years)', 'Very Long-term (> 10 years)'],
  },
  {
    id: 'risk',
    text: 'How would you react to a 20% drop in your portfolio?',
    options: ['Sell all investments', 'Sell some investments', 'Hold and wait', 'Buy more'],
  },
];

export default function OnboardingPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const router = useRouter();

  // Check for authenticated user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      // Save user profile data to Firestore in a 'userProfiles' collection
      const userProfileRef = doc(db, 'userProfiles', user.uid);
      await setDoc(userProfileRef, {
        ...answers,
        userId: user.uid,
        email: user.email,
        createdAt: new Date(),
      });
      // Redirect to the dashboard after successful submission
      router.push('/dashboard');
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Failed to save your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-2xl rounded-lg bg-gray-800 shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-gold-400 mb-2">Investor Profile</h1>
        <p className="text-center text-gray-400 mb-8">Help us understand your investment style.</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {questions.map((q) => (
            <div key={q.id}>
              <p className="font-medium text-lg text-gray-300 mb-4">{q.text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {q.options.map((option) => (
                  <label
                    key={option}
                    className={`p-4 rounded-md cursor-pointer transition-all duration-200 ${
                      answers[q.id] === option
                        ? 'bg-gold-600 text-black font-semibold ring-2 ring-gold-400'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={option}
                      checked={answers[q.id] === option}
                      onChange={() => handleAnswerChange(q.id, option)}
                      className="sr-only" // Hide the actual radio button
                    />
                    {option}
                  </label>
                ))}
              </div>
            </div>
          ))}
          
          {error && <p className="text-center text-red-400 mt-6">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-8 justify-center rounded-md border border-transparent bg-gold-600 py-3 px-4 text-sm font-medium text-black hover:bg-gold-700 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Complete Profile'}
            </button>
          </div>
        </form>
      </div>

       <style jsx global>{`
        .text-gold-400 { color: #FBBF24; }
        .bg-gold-600 { background-color: #D97706; }
        .hover\\:bg-gold-700:hover { background-color: #B45309; }
        .ring-gold-400 { --tw-ring-color: #FBBF24; }
        .focus\\:ring-gold-500:focus { --tw-ring-color: #F59E0B; }
      `}</style>
    </div>
  );
}
