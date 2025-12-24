
import React from 'react';
import { Mood } from './types';

export const MOODS: Mood[] = [
  { id: 'stressed', label: 'Stressed', icon: '😫', color: 'from-orange-400 to-red-500' },
  { id: 'fatigued', label: 'Fatigued', icon: '🥱', color: 'from-blue-400 to-indigo-500' },
  { id: 'anxious', label: 'Anxious', icon: '😰', color: 'from-yellow-400 to-orange-500' },
  { id: 'neutral', label: 'Neutral', icon: '😐', color: 'from-slate-400 to-slate-600' },
  { id: 'creative', label: 'Creative', icon: '✨', color: 'from-purple-400 to-pink-500' },
  { id: 'happy', label: 'Happy', icon: '😊', color: 'from-green-400 to-teal-500' },
];

export const SESSION_DURATION = 60; // seconds
