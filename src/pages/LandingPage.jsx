import { useState, useEffect } from 'react';

function LandingPage() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(2);

  // Services Data
  const [services, setServices] = useState([]);

  useEffect(() => {
    const savedServices = JSON.parse(localStorage.getItem('paragon_services') || '[]');
    if (savedServices.length > 0) {
      setServices(savedServices);
    } else {
      // Fallback to defaults if none in localStorage
      const defaults = [
        { id: 'software', icon: '💻', title: 'Software Development', description: 'Production-ready code across web, mobile, and backend — built to your specs.', features: ['Full-Stack Web & Mobile Apps', 'iOS & Android', 'REST & SOAP APIs', 'Database Design', 'QA Testing'] },
        { id: 'infrastructure', icon: '☁️', title: 'Infrastructure & Cloud', description: 'Design, deploy, and manage infrastructure — cloud, on-premise, or hybrid.', features: ['AWS, Azure & GCP', 'Hybrid Setups', 'Database Admin', 'Security Hardening', 'Cost Optimization'] },
        { id: 'payments', icon: '💳', title: 'Payments & PCI Compliance', description: 'PCI DSS-compliant payment systems and regulatory compliance.', features: ['PCI DSS Systems', 'Card Processing', 'ACH/NACHA', 'AML Compliance', 'Reconciliation'] },
        { id: 'callcenter', icon: '📞', title: 'Call Center & Telemarketing', description: 'Inbound & outbound operations with multilingual agents.', features: ['Inbound & Outbound', 'Lead Generation', 'Customer Service', 'Multichannel Support', 'Campaign Management'] }
      ];
      setServices(defaults);
      localStorage.setItem('paragon_services', JSON.stringify(defaults));
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const updateCards = () => setCardsPerView(window.innerWidth <= 800 ? 1 : 2);
    updateCards();
    window.addEventListener('resize', updateCards);
    return () => window.removeEventListener('resize', updateCards);
  }, []);

  const maxIndex = Math.max(0, services.length - cardsPerView);

  const goToSlide = (index) => {
    setCurrentIndex(Math.max(0, Math.min(index, maxIndex)));
  };

  const openModal = (service) => setSelectedService(service);
  const closeModal = () => setSelectedService(null);

  // Contact Form State
  const [formData, setFormData] = useState({
    name: '', email: '', company: '', service: '', message: ''
  });

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const submission = {
      ...formData,
      id: Date.now(),
      date: new Date().toISOString(),
      status: 'New'
    };

    let submissions = JSON.parse(localStorage.getItem('paragon_submissions') || '[]');
    submissions.unshift(submission);
    localStorage.setItem('paragon_submissions', JSON.stringify(submissions));

    alert('Message Sent Successfully! ✓');
    setFormData({ name: '', email: '', company: '', service: '', message: '' });
  };

  return (
    <div className="container">
      {/* Navbar */}
      <div className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="logo">Paragon Connect</div>
        <button className={`nav-toggle ${isNavOpen ? 'active' : ''}`} onClick={() => setIsNavOpen(!isNavOpen)}>
          <span className="hamburger"></span>
        </button>
        <div className={`nav-menu ${isNavOpen ? 'nav-open' : ''}`}>
          <ul className="nav-links">
            <li><a href="#home" onClick={() => setIsNavOpen(false)}>Home</a></li>
            <li><a href="#services" onClick={() => setIsNavOpen(false)}>Services</a></li>
            <li><a href="#company" onClick={() => setIsNavOpen(false)}>Company</a></li>
            <li><a href="#team" onClick={() => setIsNavOpen(false)}>Teams</a></li>
            <li><a href="#contact" onClick={() => setIsNavOpen(false)}>Contact</a></li>
          </ul>
        </div>
        {isNavOpen && <div className="nav-overlay active" onClick={() => setIsNavOpen(false)}></div>}
      </div>

      {/* Hero */}
      <div className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge">Global BPO & Tech Excellence</div>
          <h1>Excellence in Business Process Outsourcing & Technology Services</h1>
          <p>Empowering global businesses with premium solutions from New York to Khulna. Efficiency, Trust, and Innovation at your fingertips.</p>
          <div className="stats-row">
            <div className="stat-item"><div className="stat-number">24/7</div><div className="stat-label">Operations</div></div>
            <div className="stat-item"><div className="stat-number">4+</div><div className="stat-label">Languages</div></div>
            <div className="stat-item"><div className="stat-number">70%</div><div className="stat-label">Cost Savings</div></div>
            <div className="stat-item"><div className="stat-number">PCI DSS</div><div className="stat-label">Compliant</div></div>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-globe">🌍</div>
          <span>NY – Khulna | Seamless Operations</span>
        </div>
      </div>

      {/* Services Carousel */}
      <div className="section-header" id="services">
        <h2>What We Provide</h2>
        <p>Strategic Solutions for Global Growth</p>
      </div>

      <div className="carousel-container">
        <button className="carousel-btn carousel-btn-prev" onClick={() => goToSlide(currentIndex - 1)} disabled={currentIndex === 0}>←</button>
        
        <div className="carousel-track-wrapper">
          <div className="carousel-track" style={{ transform: `translateX(-${currentIndex * (100 / cardsPerView)}%)` }}>
            {services.map(service => (
              <div key={service.id} className="service-card">
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <ul className="feature-list">
                  {service.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                <button className="service-link" onClick={() => openModal(service)}>Learn More →</button>
              </div>
            ))}
          </div>
        </div>

        <button className="carousel-btn carousel-btn-next" onClick={() => goToSlide(currentIndex + 1)} disabled={currentIndex >= maxIndex}>→</button>
      </div>

      <div className="carousel-dots">
        {Array.from({ length: maxIndex + 1 }).map((_, i) => (
          <button key={i} className={`carousel-dot ${i === currentIndex ? 'active' : ''}`} onClick={() => goToSlide(i)} />
        ))}
      </div>

      {/* Overview */}
      <div className="overview" id="company">
        <div className="overview-text">
          <h2>Precision, Performance, and Paragon Connect</h2>
          <p>Headquartered in the heart of New York City, Paragon Connect bridges the gap between high-level strategy and high-performance operations. Our state-of-the-art facilities in Khulna, Bangladesh, offer world-class talent with dedication to quality and compliance.</p>
          <button className="btn-primary" onClick={() => document.getElementById('team').scrollIntoView({ behavior: 'smooth' })}>
            Learn More About Us →
          </button>
        </div>
        <div className="overview-stats">
          <div className="stat-block"><div className="stat-number">NYC</div><div className="stat-label">Global HQ</div></div>
          <div className="stat-block"><div className="stat-number">Khulna</div><div className="stat-label">Innovation Hub</div></div>
          <div className="stat-block"><div className="stat-number">100+</div><div className="stat-label">Experts</div></div>
        </div>
      </div>

      {/* Impact */}
      <div className="section-header">
        <h2>Our Impact in Numbers</h2>
        <p>Real results that drive transformation</p>
      </div>
      <div className="impact-grid">
        <div className="impact-card"><div className="impact-number">150+</div><div>Projects Delivered</div></div>
        <div className="impact-card"><div className="impact-number">24/7</div><div>Support Coverage</div></div>
        <div className="impact-card"><div className="impact-number">98%</div><div>Client Retention</div></div>
        <div className="impact-card"><div className="impact-number">$10M+</div><div>Client Savings</div></div>
      </div>

      {/* Team */}
      <div className="section-header" id="team">
        <h2>Meet Our Team</h2>
        <p>The talented people behind our success</p>
      </div>
      <div className="team-grid">
        {['Alexander Mitchell', 'Sarah Chen', 'Rafiqul Islam', 'Emily Rodriguez', 'David Thompson', 'Nusrat Jahan'].map((name, i) => (
          <div key={i} className="team-card">
            <div className="team-image">
              <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="200" height="200" fill="#e5e7eb"/>
                <circle cx="100" cy="75" r="40" fill="#9ca3af"/>
                <ellipse cx="100" cy="170" rx="65" ry="45" fill="#9ca3af"/>
              </svg>
            </div>
            <h3>{name}</h3>
            <p className="team-role">{['CEO', 'CTO', 'Head of Operations', 'VP Client Relations', 'Lead Software Architect', 'Cloud Infrastructure Manager'][i]}</p>
          </div>
        ))}
      </div>

      {/* Contact */}
      <div className="contact-section" id="contact">
        <div className="section-header">
          <h2>Get In Touch</h2>
          <p>Ready to transform your business? Let's discuss how we can help.</p>
        </div>
        
        <div className="contact-container">
          <div className="contact-info">
            <h3>Let's Start a Conversation</h3>
            <p>Whether you're looking to optimize operations, reduce costs, or scale your business, our team is ready to help.</p>
            <div className="contact-details">
              <div className="contact-item"><div className="contact-icon">📍</div><div><h4>Global HQ</h4><p>New York, NY</p></div></div>
              <div className="contact-item"><div className="contact-icon">🏢</div><div><h4>Innovation Hub</h4><p>Khulna, Bangladesh</p></div></div>
              <div className="contact-item"><div className="contact-icon">✉️</div><div><h4>Email Us</h4><p><a href="mailto:info@paragonconnect.com">info@paragonconnect.com</a></p></div></div>
              <div className="contact-item"><div className="contact-icon">📞</div><div><h4>Call Us</h4><p><a href="tel:+12125551234">+1 (212) 555-1234</a></p></div></div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleFormSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleFormChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input type="email" id="email" name="email" value={formData.email} onChange={handleFormChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="company">Company</label>
              <input type="text" id="company" name="company" value={formData.company} onChange={handleFormChange} />
            </div>
            <div className="form-group">
              <label htmlFor="service">Service Interested In</label>
              <select id="service" name="service" value={formData.service} onChange={handleFormChange}>
                <option value="">Select a service</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
            <div className="form-group full-width">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" value={formData.message} onChange={handleFormChange} rows="5" required></textarea>
            </div>
            <button type="submit" className="btn-submit">Send Message →</button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <footer>
        <div className="footer-grid">
          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              {services.slice(0, 4).map(s => (
                <li key={s.id}>{s.title}</li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul><li>About Us</li><li>Our Impact</li><li>Careers</li><li>Contact</li></ul>
          </div>
          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul>
              <li>📍 New York, NY</li>
              <li>📍 Khulna, Bangladesh</li>
              <li><a href="mailto:info@paragonconnect.com">✉️ info@paragonconnect.com</a></li>
              <li><a href="tel:+12125551234">📞 +1 (212) 555-1234</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <div className="footer-logo">Paragon Connect</div>
            <p>Excellence in Business Process Outsourcing & Technology Services.</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Paragon Connect. All rights reserved.</p>
          <div className="footer-links">
            <a href="/admin" style={{ opacity: 0.6 }}>Admin</a>
          </div>
        </div>
      </footer>

      {/* Service Modal */}
      {selectedService && (
        <div className="modal-overlay modal-open" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>✕</button>
            <div className="modal-header">
              <div className="modal-icon">{selectedService.icon}</div>
              <h2>{selectedService.title}</h2>
            </div>
            <div className="modal-body">
              <p className="modal-description">{selectedService.description}</p>
              <div className="modal-details">
                <h3>Key Features</h3>
                <ul className="modal-features">
                  {selectedService.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>
              <button className="btn-submit" onClick={closeModal}>Contact Us About This Service →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;