import React, { useState, useRef } from 'react';
import emailjs from 'emailjs-com';
import ReCAPTCHA from 'react-google-recaptcha';
import styles from './Contact.module.css';

const ErrorMessage = ({ message }) => (
  <div className={styles.errorMessageText}>
    <span>⚠</span> {message}
  </div>
);

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    recruiter: false,
  });
  const [errors, setErrors] = useState({});
  const [formStatus, setFormStatus] = useState('');
  const recaptchaRef = useRef();

  const validate = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = 'Name is required.';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid.';
    }
    if (!recaptchaRef.current.getValue()) {
      newErrors.recaptcha = 'Please complete the reCAPTCHA.';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const onRecaptchaChange = () => {
    if (errors.recaptcha) {
      setErrors({ ...errors, recaptcha: null });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const serviceID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const userID = process.env.NEXT_PUBLIC_EMAILJS_USER_ID;

    emailjs.sendForm(serviceID, templateID, e.target, userID)
      .then((result) => {
        console.log(result.text);
        setFormStatus('success');
        setFormData({ name: '', email: '', message: '', recruiter: false });
        recaptchaRef.current.reset();
        e.target.reset();
        setTimeout(() => setFormStatus(''), 5000);
      }, (error) => {
        console.log(error.text);
        setFormStatus('error');
        setTimeout(() => setFormStatus(''), 5000);
      });
  };

  return (
    <div className={styles.contactSection}>
      <div className={styles.panel}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>Get in Touch</h2>
          <p className={styles.subtitle}>Let&apos;s build something together</p>
        </div>

        {/* Contact chips */}
        <div className={styles.contactChips}>
          <a href="tel:+13213520116" className={styles.chip}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
            </svg>
            <span>+1 (321) 352-0116</span>
          </a>
          <a href="mailto:hello@carlosjunod.me" className={styles.chip}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <span>hello@carlosjunod.me</span>
          </a>
          <a href="/resume-carlos-junod-full-stack-developer.pdf" download className={styles.chip}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span>Resume</span>
          </a>
        </div>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.formRow}>
            <div className={styles.inputGroup}>
              <input
                type="text"
                name="name"
                id="contact-name"
                placeholder=" "
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? styles.inputError : ''}
                autoComplete="name"
              />
              <label htmlFor="contact-name">Name</label>
              {errors.name && <ErrorMessage message={errors.name} />}
            </div>
            <div className={styles.inputGroup}>
              <input
                type="email"
                name="email"
                id="contact-email"
                placeholder=" "
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? styles.inputError : ''}
                autoComplete="email"
              />
              <label htmlFor="contact-email">Email</label>
              {errors.email && <ErrorMessage message={errors.email} />}
            </div>
          </div>

          <div className={styles.inputGroup}>
            <textarea
              name="message"
              id="contact-message"
              placeholder=" "
              value={formData.message}
              onChange={handleChange}
              rows={4}
            />
            <label htmlFor="contact-message">Message</label>
          </div>

          <div className={styles.formFooter}>
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="recruiter"
                name="recruiter"
                checked={formData.recruiter}
                onChange={handleChange}
              />
              <label htmlFor="recruiter">I&apos;m a recruiter</label>
            </div>

            <input type="file" name="attachment" id="contact-file" className={styles.fileInput} />
            <label htmlFor="contact-file" className={styles.fileLabel}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
              </svg>
              Attach file
            </label>
          </div>

          <div className={styles.inputGroup}>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
              onChange={onRecaptchaChange}
              theme="dark"
            />
            {errors.recaptcha && <ErrorMessage message={errors.recaptcha} />}
          </div>

          <button type="submit" className={styles.submitBtn}>
            <span>Send Message</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </form>

        {/* Status messages */}
        {formStatus === 'success' && (
          <div className={styles.successMessage}>
            <span>✓</span> Message sent successfully
          </div>
        )}
        {formStatus === 'error' && (
          <div className={styles.errorMessage}>
            Failed to send. Please try again.
          </div>
        )}
      </div>
    </div>
  );
}
