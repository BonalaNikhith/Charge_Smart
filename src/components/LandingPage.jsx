import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import '../styles/LandingPage.css';
import useToken from '../customhooks/useToken';

function LandingPage() {
  const [email, setEmail] = useState();
  const [password, setPassword] = useState();
  const { setToken } = useToken();
  const navigate = useNavigate();

  const submitHandler = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch('http://localhost:3001/user/login', {
        method: 'POST',
        headers: {
          'Content-type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email,
          password,
        }),
      });

      const userLogin = await response.json();

      if (response.ok && userLogin.token) {
        setToken(userLogin.token);
        navigate('/dashboard');
        return;
      }

      alert(userLogin.message || 'Please enter the correct password/email');
    } catch (error) {
      alert('A network error has occurred');
    }
  };

  return (
    <div className="login__outer">
      <div className="login__background-image">
        <div className="login-box">
          <div className="login__hero">
            <p className="login__eyebrow">Smarter charging routes</p>
            <h1>ChargeSmart</h1>
            <p className="login__intro">
              Plan cleaner road trips with live charger discovery, richer station
              details, and a dashboard built to help you decide faster.
            </p>
            <div className="login__feature-row">
              <span className="login__feature-chip">Map-first search</span>
              <span className="login__feature-chip">Favorite stations</span>
              <span className="login__feature-chip">Connector filters</span>
            </div>
          </div>
          <form className="login__form" onSubmit={submitHandler}>
            <div className="login__form-shell">
              <h2 className="login__form-title">Welcome back</h2>
              <p className="login__form-copy">
                Sign in to continue exploring nearby charging stations.
              </p>
              <div className="login__input-box">
                <label className="login__input-field">
                  <span>Email</span>
                  <input
                    type="text"
                    className="login__input-user"
                    placeholder="name@example.com"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="login__input-field">
                  <span>Password</span>
                  <input
                    type="password"
                    className="login__input-user"
                    placeholder="Enter your password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
              </div>
              <div className="login__button-box">
                <button type="submit" className="login__button">
                  Login
                </button>
                <Link to="/signUp" className="login__button login__button--secondary">
                  Create account
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

LandingPage.propTypes = {
  setToken: PropTypes.func,
};

export default LandingPage;
