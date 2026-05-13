import React, { useState, useEffect } from "react";
import "./App.css";

const App = () => {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({ phone: "", code: "" });
  const [step, setStep] = useState(1);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const formatDisplay = (value) => {
    if (!value) return "";
    const digits = value.replace(/\D/g, "");

    let result = "+7";

    const part1 = digits.slice(1, 4);
    const part2 = digits.slice(4, 7);
    const part3 = digits.slice(7, 9);
    const part4 = digits.slice(9, 11);

    if (part1) result += " " + part1;
    if (part2) result += " " + part2;
    if (part3) result += " " + part3;
    if (part4) result += " " + part4;

    return result;
  };

  const handlePhoneChange = (e) => {
    let input = e.target.value.replace(/\D/g, "");

    if (!input) {
      setPhone("");
      return;
    }

    if (input[0] !== "7") {
      input = "7" + input;
    }

    const cleanValue = input.slice(0, 11);

    setPhone(cleanValue);
    setErrors({ ...errors, phone: "" });
  };

  const handlePhoneFocus = () => {
    if (!phone) {
      setPhone("7");
    }
  };

  const requestOtp = async () => {
    if (phone.length < 11) {
      setErrors({ ...errors, phone: "Поле является обязательным" });
      return;
    }

    try {
      await fetch("/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      setStep(2);
      setTimer(30);
    } catch (err) {
      console.error("Ошибка сети:", err);
      setStep(2);
      setTimer(30);
    }
  };

  const handleCodeChange = (e) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 6) {
      setCode(val);
      setErrors({ ...errors, code: "" });
    }
  };

  const handleSignIn = async () => {
    if (code.length < 6) {
      setErrors({ ...errors, code: "Код должен содержать 6 цифр" });
      return;
    }
    try {
      const response = await fetch("/users/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      if (response.ok) {
        await fetch("/users/session", { method: "POST" });
        alert("Вход выполнен!");
      } else {
        setErrors({ ...errors, code: "Неверный код" });
      }
    } catch (err) {
      console.error("Ошибка авторизации:", err);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Вход</h2>
        <p>
          {step === 1
            ? "Введите номер телефона для входа в личный кабинет"
            : "Введите проверочный код для входа в личный кабинет"}
        </p>

        <div className="input-group">
          <input
            className="auth-input"
            type="text"
            value={formatDisplay(phone)}
            onChange={handlePhoneChange}
            onFocus={handlePhoneFocus}
            placeholder="Телефон"
            disabled={step === 2}
          />
          {errors.phone && (
            <span className="error-message">{errors.phone}</span>
          )}
        </div>

        {step === 2 && (
          <div className="input-group">
            <input
              className="auth-input"
              type="text"
              value={code}
              onChange={handleCodeChange}
              placeholder="Проверочный код"
              autoFocus
            />
            {errors.code && (
              <span className="error-message">{errors.code}</span>
            )}
          </div>
        )}

        <div className="button-container">
          <button
            className="auth-button"
            onClick={step === 1 ? requestOtp : handleSignIn}
          >
            {step === 1 ? "Продолжить" : "Войти"}
          </button>

          {step === 2 && (
            <div className="resend-block">
              {timer > 0 ? (
                <span className="timer-text">
                  Запросить повторный код можно через {timer} секунд
                </span>
              ) : (
                <button className="resend-btn" onClick={requestOtp}>
                  Запросить код еще раз
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
