import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './components/IndexPage';
import Register from './components/Register';
import Login from './components/Login';
import Home from './components/Home';
import ExpenseWindow from './components/ExpenseWindow';
import CurrencyConverter from './components/CurrencyConverter';
import History from "./components/History";
import Analysis from "./components/Analysis";


import './App.css';

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/expenses/:budgetId" element={<ExpenseWindow />} />
      <Route path="/currency-converter" element={<CurrencyConverter />} />
      <Route path="/history" element={<History />} />
      <Route path="/analysis" element={<Analysis />} />
    </Routes>
  </BrowserRouter>
);

export default App;
