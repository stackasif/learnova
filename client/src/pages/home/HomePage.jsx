import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  MdAccountTree,
  MdAnalytics,
  MdArrowForward,
  MdArticle,
  MdBarChart,
  MdCall,
  MdCampaign,
  MdClose,
  MdCloud,
  MdCode,
  MdCoffee,
  MdDataObject,
  MdDataset,
  MdDns,
  MdHub,
  MdJavascript,
  MdLayers,
  MdMenu,
  MdPalette,
  MdPsychology,
  MdSchool,
  MdScience,
  MdStorage,
  MdTableChart,
  MdTerminal,
  MdTrendingUp,
  MdWbSunny,
  MdWeb,
  MdWorkOutline,
} from 'react-icons/md';
import heroVideo from '../../assets/hero-video.mp4';
import learnovaNavbarLogo from '../../assets/learnova-navbar-logo.jpg';

// Course categories and courses displayed in the interactive tabs section
const COURSE_CATEGORIES = [
  {
    id: 'web',
    label: 'Web Development (11)',
    courses: [
      { name: 'Angular', icon: MdWeb },
      { name: 'Frontend with React & Next JS', icon: MdLayers },
      { name: 'Full Stack Java', icon: MdCoffee },
      { name: 'Full Stack MERN', icon: MdTerminal },
      { name: 'Full Stack PHP', icon: MdDns },
      { name: 'JavaScript ES6+', icon: MdJavascript },
      { name: 'Node JS', icon: MdHub },
      { name: 'PHP with MySQL', icon: MdStorage },
      { name: 'React with Next JS', icon: MdCode },
      { name: 'Web Designing', icon: MdPalette },
      { name: 'WordPress', icon: MdArticle },
    ],
  },
  {
    id: 'data',
    label: 'Data & AI (7)',
    courses: [
      { name: 'AI & ML', icon: MdPsychology },
      { name: 'Data Analytics', icon: MdAnalytics },
      { name: 'Data Science', icon: MdScience },
      { name: 'Excel Basic & Advance', icon: MdTableChart },
      { name: 'Full Stack Data Science', icon: MdDataset },
      { name: 'Power BI', icon: MdBarChart },
      { name: 'SQL', icon: MdStorage },
    ],
  },
  {
    id: 'prog',
    label: 'Programming (2)',
    courses: [
      { name: 'Core Python', icon: MdDataObject },
      { name: 'Data Structures', icon: MdAccountTree },
    ],
  },
  {
    id: 'business',
    label: 'Business & Training (3)',
    courses: [
      { name: 'Digital Marketing', icon: MdCampaign },
      { name: 'Salesforce Admin & Development', icon: MdCloud },
      { name: 'Summer Training', icon: MdWbSunny },
    ],
  },
];

// Three key reasons students learn at Learnova
const WHY_US_ITEMS = [
  {
    title: 'Project-Based Classes',
    description: 'Learn by building real-world projects instead of just watching tutorials.',
    icon: MdCode,
  },
  {
    title: 'Beginner to Advanced',
    description: 'Start with the fundamentals and gradually develop advanced technical skills.',
    icon: MdTrendingUp,
  },
  {
    title: 'Job-Focused Skills',
    description: 'Develop practical skills that prepare you for real industry opportunities.',
    icon: MdWorkOutline,
  },
];

// Four-step student learning journey
const LEARNING_STEPS = [
  {
    number: '01',
    title: 'Choose a Course',
    description: 'Find the right course based on your interests and career goals.',
  },
  {
    number: '02',
    title: 'Learn the Basics',
    description: 'Understand concepts through structured lessons and expert guidance.',
  },
  {
    number: '03',
    title: 'Build Projects',
    description: 'Apply your knowledge by creating practical real-world projects.',
  },
  {
    number: '04',
    title: 'Get Certified',
    description: 'Complete your learning journey and receive your course certification.',
  },
];

// Sample student projects displayed in the Hero Student Workspace preview card
const HERO_PROJECTS = [
  {
    title: 'Student Management Portal',
    stack: 'React • Node JS • MongoDB',
    status: 'Deployed',
  },
  {
    title: 'AI Sales & Analytics Dashboard',
    stack: 'Python • Power BI • SQL',
    status: 'In Review',
  },
  {
    title: 'E-Commerce Storefront',
    stack: 'Next JS • Tailwind CSS',
    status: 'Completed',
  },
];

export default function HomePage() {
  // State to open/close the mobile dropdown menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // State to show/hide navbar on scroll (hide on scroll down, show on scroll up)
  const [showNavbar, setShowNavbar] = useState(true);

  // State to track which course category tab is currently selected
  const [activeTabId, setActiveTabId] = useState('web');

  // Initialize AOS (Animate On Scroll) without mirror/reverse flicker
  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-out',
      once: true,
      mirror: false,
      offset: 80,
    });
  }, []);

  // Listen to page scroll to show/hide the sticky navbar
  useEffect(() => {
    let lastScrollY = window.scrollY;

    function handleScroll() {
      const currentScrollY = window.scrollY;

      // Always show near the very top or when scrolling up
      if (currentScrollY < 10 || currentScrollY < lastScrollY) {
        setShowNavbar(true);
      } else {
        setShowNavbar(false);
        setMobileMenuOpen(false);
      }

      lastScrollY = currentScrollY;
    }

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Find the active category object to render its courses
  let activeCategory = COURSE_CATEGORIES[0];
  for (let i = 0; i < COURSE_CATEGORIES.length; i += 1) {
    if (COURSE_CATEGORIES[i].id === activeTabId) {
      activeCategory = COURSE_CATEGORIES[i];
      break;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-off-white text-on-surface font-body antialiased overflow-x-hidden">
      {/* 1. Transparent Header with Primary-Colored Navbar Contents Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-transparent px-4 lg:px-6 pt-3 transition-transform duration-300 ${
          showNavbar ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 h-[60px] rounded-xl bg-dark-navy text-on-dark-navy border border-[#26394A] shadow-md flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            <img
              src={learnovaNavbarLogo}
              alt="Learnova logo"
              className="w-9 h-9 rounded-lg object-cover border border-muted-gold/50 shrink-0"
            />
            <span className="font-title text-[16px] font-semibold text-white">Learnova</span>
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            <a
              href="#courses"
              className="font-label text-[13px] font-semibold text-white hover:text-muted-gold transition-colors"
            >
              Courses
            </a>
            <a
              href="#why-us"
              className="font-label text-[13px] font-semibold text-white hover:text-muted-gold transition-colors"
            >
              Why Us
            </a>
            <a
              href="#learning-path"
              className="font-label text-[13px] font-semibold text-white hover:text-muted-gold transition-colors"
            >
              Learning Path
            </a>
          </nav>

          {/* Login Admin Button & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded bg-muted-gold text-on-muted-gold font-label text-[13px] font-semibold hover:bg-[#d4b77d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              Login Admin
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-[#26394A] bg-primary-hover text-on-primary hover:border-muted-gold transition-colors"
            >
              {mobileMenuOpen ? (
                <MdClose className="text-[20px]" aria-hidden="true" />
              ) : (
                <MdMenu className="text-[20px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen ? (
          <div className="md:hidden max-w-[1200px] mx-auto mt-2 rounded-xl border border-[#26394A] bg-dark-navy shadow-md px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
              <a
                href="#courses"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-[14px] font-semibold text-on-primary py-1"
              >
                Courses
              </a>
              <a
                href="#why-us"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-[14px] font-semibold text-on-primary py-1"
              >
                Why Us
              </a>
              <a
                href="#learning-path"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-[14px] font-semibold text-on-primary py-1"
              >
                Learning Path
              </a>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded bg-muted-gold text-on-muted-gold font-label text-[14px] font-semibold hover:bg-[#d4b77d] transition-colors"
              >
                Login Admin
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        {/* 2. Hero Section (Full Viewport Height) */}
        <section className="relative bg-dark-navy text-on-dark-navy overflow-hidden min-h-screen pt-[84px] flex items-center">
          {/* Background Hero Video with Light White Blur */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            <video
              src={heroVideo}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm" />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 lg:px-6 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Hero Copy */}
              <div data-aos="fade-up" className="lg:col-span-7 flex flex-col gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-muted-gold" aria-hidden="true" />
                  <span className="font-label text-[11px] font-semibold uppercase text-muted-gold tracking-wider">
                    BUILD YOUR FUTURE WITH TECHNOLOGY
                  </span>
                </div>

                <h1 className="font-display italic text-[32px] leading-[38px] lg:text-[52px] lg:leading-[58px] font-bold tracking-tight text-white drop-shadow-sm">
                  Learn to build things people actually use.
                </h1>

                <p className="font-body text-[13.5px] lg:text-[14.5px] leading-[23px] text-white max-w-prose drop-shadow-sm">
                  Turn your curiosity into real-world skills. Learn programming, web development,
                  data and AI through practical projects and expert guidance.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href="#courses"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-muted-gold text-on-muted-gold font-label text-[13px] font-semibold hover:bg-[#d4b77d] transition-colors"
                  >
                    Explore Courses
                  </a>

                  <a
                    href="#summer-training"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded border border-on-dark-navy text-on-dark-navy bg-transparent font-label text-[13px] font-semibold hover:bg-primary-hover transition-colors"
                  >
                    Book a Free Demo
                  </a>
                </div>
              </div>

              {/* Right Hero Content: Student Learning & Project Showcase Card */}
              <div data-aos="fade-up" data-aos-delay="150" className="lg:col-span-5">
                <div className="bg-[#10202d]/95 backdrop-blur-md border border-[#26394A] border-t-2 border-t-muted-gold rounded-xl shadow-2xl overflow-hidden transition-transform duration-300 hover:-translate-y-0.5">
                  {/* Card Top Bar */}
                  <div className="px-4 py-3 bg-[#0D1D2A] border-b border-[#26394A] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-muted-gold" aria-hidden="true" />
                      <span className="font-label text-[12px] font-semibold text-white">
                        Learnova Student Workspace
                      </span>
                    </div>
                  </div>

                  {/* Active Track Progress */}
                  <div className="p-5 flex flex-col gap-4">
                    <div className="flex flex-col gap-2 bg-[#152636] border border-[#26394A] rounded-lg p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-[13px] font-semibold text-white">
                          Full Stack MERN Track
                        </span>
                        <span className="font-label text-[12px] font-semibold text-muted-gold tabular-nums">
                          78% Complete
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#0D1D2A] overflow-hidden">
                        <div className="h-full w-[78%] rounded-full bg-muted-gold" />
                      </div>
                    </div>

                    {/* Built Student Projects List */}
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-text-on-dark-muted">
                        Student Portfolio Projects
                      </span>
                      {HERO_PROJECTS.map((project) => (
                        <div
                          key={project.title}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#152636]/80 border border-[#26394A] hover:border-muted-gold/50 transition-colors"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-[13px] font-semibold text-white truncate">
                              {project.title}
                            </span>
                            <span className="font-body text-[11.5px] text-text-on-dark-muted truncate">
                              {project.stack}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-muted-gold/15 border border-muted-gold/40 font-label text-[11px] font-semibold text-muted-gold whitespace-nowrap shrink-0">
                            {project.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Outcomes Strip */}
                    <div className="pt-3 border-t border-[#26394A] flex items-center justify-between text-[11.5px] text-text-on-dark-muted">
                      <span>1-on-1 Mentor Code Reviews</span>
                      <span className="text-muted-gold font-semibold">Job-Ready Portfolio</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Institute Highlights / Stats Section */}
        <section aria-label="Institute Highlights" className="bg-surface border-b border-border">
          <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-border">
              <div data-aos="fade-up" className="flex flex-col items-center text-center px-4 gap-1">
                <span className="font-headline text-[20px] lg:text-[26px] font-bold text-primary tabular-nums">
                  23
                </span>
                <span className="font-body text-[12px] text-text-muted">Courses</span>
              </div>
              <div data-aos="fade-up" data-aos-delay="100" className="flex flex-col items-center text-center px-4 gap-1">
                <span className="font-headline text-[20px] lg:text-[26px] font-bold text-primary tabular-nums">
                  4
                </span>
                <span className="font-body text-[12px] text-text-muted">Learning Tracks</span>
              </div>
              <div data-aos="fade-up" data-aos-delay="200" className="flex flex-col items-center text-center px-4 gap-1">
                <span className="font-headline text-[20px] lg:text-[26px] font-bold text-primary tabular-nums">
                  100%
                </span>
                <span className="font-body text-[12px] text-text-muted">Hands-on Practice</span>
              </div>
              <div data-aos="fade-up" data-aos-delay="300" className="flex flex-col items-center text-center px-4 gap-1">
                <span className="inline-flex items-center justify-center h-7 lg:h-9 text-primary">
                  <MdWbSunny className="text-[22px]" aria-hidden="true" />
                </span>
                <span className="font-body text-[12px] text-text-muted">
                  Summer Training Programs
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Courses We Teach (Interactive Category Tabs) */}
        <section id="courses" className="py-12 lg:py-20 scroll-mt-20">
          <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div data-aos="fade-up" className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-[20px] lg:text-[24px] font-bold text-primary">
                Courses We Teach
              </h2>
              <p className="font-body text-[13px] lg:text-[14px] text-text-secondary">
                Explore our industry-relevant courses and choose the right learning path for your
                career.
              </p>
            </div>

            <div className="w-full">
              {/* Category Tab Buttons */}
              <div
                role="tablist"
                aria-label="Course categories"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2"
              >
                {COURSE_CATEGORIES.map((category) => {
                  const isSelected = category.id === activeTabId;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveTabId(category.id)}
                      className={`px-4 py-1.5 rounded-full border font-label text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-muted text-on-surface border-border hover:border-muted-gold'
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Category Courses Grid */}
              <div role="tabpanel" data-aos="fade-up" data-aos-delay="100" className="pt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {activeCategory.courses.map((course) => {
                    const CourseIcon = course.icon;
                    return (
                      <a
                        key={course.name}
                        href="#summer-training"
                        className="bg-surface border border-border hover:border-muted-gold rounded-md p-3.5 flex items-center gap-3 transition-colors group"
                      >
                        <span className="w-8 h-8 rounded bg-surface-muted text-primary group-hover:bg-muted-gold group-hover:text-on-muted-gold flex items-center justify-center shrink-0 transition-colors">
                          <CourseIcon className="text-[16px]" aria-hidden="true" />
                        </span>
                        <span className="font-body text-[13px] font-semibold text-on-surface">
                          {course.name}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Why Students Learn Here */}
        <section id="why-us" className="py-12 lg:py-20 bg-surface border-y border-border scroll-mt-20">
          <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div data-aos="fade-up" className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-[20px] lg:text-[24px] font-bold text-primary">
                Why Students Learn Here
              </h2>
              <p className="font-body text-[13px] lg:text-[14px] text-text-secondary">
                More than just classroom learning. Build skills that matter in the real world.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {WHY_US_ITEMS.map((item, index) => {
                const ItemIcon = item.icon;
                return (
                  <article
                    key={item.title}
                    data-aos="fade-up"
                    data-aos-delay={index * 100}
                    className="h-full bg-surface border border-border border-t-4 border-t-muted-gold rounded-lg p-5 flex flex-col gap-3"
                  >
                    <div className="w-9 h-9 rounded bg-surface-muted flex items-center justify-center text-primary">
                      <ItemIcon className="text-[18px]" aria-hidden="true" />
                    </div>
                    <header className="flex flex-col gap-1">
                      <h3 className="font-title text-[15px] font-semibold text-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-[13px] text-text-secondary">
                        {item.description}
                      </p>
                    </header>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. How Your Learning Works */}
        <section id="learning-path" className="py-12 lg:py-20 scroll-mt-20">
          <div className="max-w-[1200px] mx-auto px-4 lg:px-6 flex flex-col gap-8">
            <div data-aos="fade-up" className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-[20px] lg:text-[24px] font-bold text-primary">
                How Your Learning Works
              </h2>
              <p className="font-body text-[13px] lg:text-[14px] text-text-secondary">
                A simple learning journey designed to take you from beginner to confident
                developer.
              </p>
            </div>

            <div className="relative grid grid-cols-1 lg:grid-cols-4 gap-5 items-stretch">
              {/* Connecting horizontal line on desktop */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-10 left-[12%] right-[12%] h-px bg-border-strong z-0"
              />

              {LEARNING_STEPS.map((step, index) => (
                <article
                  key={step.number}
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                  className="relative z-10 h-full bg-surface border border-border rounded-lg p-5 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-headline text-[18px] lg:text-[22px] font-bold text-text-muted tabular-nums">
                      {step.number}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-muted-gold" aria-hidden="true" />
                  </div>
                  <header className="flex flex-col gap-1">
                    <h3 className="font-title text-[15px] font-semibold text-on-surface">
                      {step.title}
                    </h3>
                    <p className="font-body text-[12.5px] text-text-secondary">
                      {step.description}
                    </p>
                  </header>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Summer Training CTA Banner */}
        <section
          id="summer-training"
          className="bg-dark-navy text-on-dark-navy border-t border-[#26394A] scroll-mt-20"
        >
          <div data-aos="fade-up" className="max-w-[1200px] mx-auto px-4 lg:px-6 py-12 lg:py-16">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-l-4 border-l-muted-gold pl-5">
              <div className="flex flex-col gap-1.5 max-w-xl">
                <span className="font-label text-[11px] font-semibold uppercase text-muted-gold tracking-wider">
                  LIMITED ENROLMENTS
                </span>
                <h2 className="font-headline text-[20px] lg:text-[24px] font-bold text-on-dark-navy">
                  Summer Training is Open
                </h2>
                <p className="font-body text-[13px] lg:text-[14px] text-text-on-dark-muted">
                  Make your summer productive. Learn practical skills, work on projects and prepare
                  for your future.
                </p>
              </div>

              <div className="shrink-0">
                <a
                  href="#courses"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-muted-gold text-on-muted-gold font-label text-[13px] font-semibold hover:bg-[#d4b77d] transition-colors"
                >
                  <span>Enrol Now</span>
                  <MdArrowForward className="text-[16px]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. Footer */}
      <footer className="bg-surface border-t border-border">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-border">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center">
                  <MdSchool className="text-[16px] text-muted-gold" aria-hidden="true" />
                </span>
                <span className="font-title text-[15px] font-semibold text-primary">Learnova</span>
              </div>
              <p className="font-body text-[12px] text-text-secondary">
                Building skills. Creating opportunities.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
              <a
                href="tel:+919810012345"
                className="inline-flex items-center gap-2 text-on-surface hover:text-primary transition-colors"
              >
                <MdCall className="text-[16px] text-primary" aria-hidden="true" />
                <span className="font-label text-[13px] font-semibold tabular-nums">
                  +91 98100 12345
                </span>
              </a>

              <div className="flex items-center gap-2">
                <a
                  href="#linkedin"
                  aria-label="LinkedIn"
                  className="w-9 h-9 rounded border border-border flex items-center justify-center text-text-secondary hover:border-muted-gold hover:text-primary transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                <a
                  href="#youtube"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded border border-border flex items-center justify-center text-text-secondary hover:border-muted-gold hover:text-primary transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="font-body text-[12px] text-text-muted">
              &copy; 2026 Learnova. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <a
                href="#courses"
                className="font-body text-[12px] text-text-muted hover:text-primary transition-colors"
              >
                Courses
              </a>
              <a
                href="#why-us"
                className="font-body text-[12px] text-text-muted hover:text-primary transition-colors"
              >
                Why Us
              </a>
              <a
                href="#learning-path"
                className="font-body text-[12px] text-text-muted hover:text-primary transition-colors"
              >
                Learning Path
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
