'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSend, FiX, FiPhone, FiMail, FiMapPin, FiChevronDown, FiMenu, FiMessageCircle } from 'react-icons/fi'
import { PiLeafFill, PiTreeFill, PiFlowerFill, PiPlantFill, PiStarFill, PiQuotesFill, PiSunFill } from 'react-icons/pi'
import { RiLeafLine, RiScissors2Line, RiPaintBrushLine, RiSunLine, RiWaterFlashLine } from 'react-icons/ri'
import { BsFacebook, BsInstagram, BsTwitterX } from 'react-icons/bs'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '699390d2a32ee9244077111c'

const SERVICES = [
  {
    icon: 'leaf',
    title: 'Lawn Care',
    description: 'Regular mowing, edging, feeding, and aeration to keep your lawn lush and healthy throughout every season. We tailor our approach to Irish soil and climate conditions.',
  },
  {
    icon: 'scissors',
    title: 'Hedge Trimming',
    description: 'Precise shaping and maintenance of hedges, topiary, and border shrubs. We handle everything from low box hedging to tall leylandii boundaries.',
  },
  {
    icon: 'brush',
    title: 'Garden Design',
    description: 'Full garden design and landscaping services, from initial consultation through to planting plans, patio installation, and feature creation.',
  },
  {
    icon: 'sun',
    title: 'Seasonal Maintenance',
    description: 'Year-round care programmes including spring clean-ups, summer planting, autumn leaf clearance, and winter protection for tender plants.',
  },
  {
    icon: 'tree',
    title: 'Tree Surgery',
    description: 'Professional tree felling, crown reduction, pruning, and stump grinding. Fully insured and compliant with all local authority regulations.',
  },
  {
    icon: 'water',
    title: 'Power Washing',
    description: 'High-pressure cleaning for driveways, patios, decking, and garden walls. We restore surfaces to like-new condition without damaging the material.',
  },
]

const TESTIMONIALS = [
  {
    quote: 'Dublin Garden Services transformed our tired back garden into a beautiful family space. The team was professional, punctual, and the attention to detail was outstanding.',
    name: 'Margaret O\'Brien',
    area: 'Ranelagh',
    stars: 5,
  },
  {
    quote: 'We\'ve been using them for monthly maintenance for over three years now. Our lawn has never looked better, and the hedge trimming is always immaculate.',
    name: 'Cormac Fitzpatrick',
    area: 'Blackrock',
    stars: 5,
  },
  {
    quote: 'Fantastic garden design service. They listened to exactly what we wanted and delivered beyond our expectations. The planting scheme is gorgeous year-round.',
    name: 'Sinead Murray',
    area: 'Drumcondra',
    stars: 5,
  },
  {
    quote: 'Had two large sycamores taken down safely and efficiently. The crew was incredibly careful around our greenhouse and the clean-up afterwards was spotless.',
    name: 'Patrick Nolan',
    area: 'Dalkey',
    stars: 5,
  },
  {
    quote: 'The power washing brought our driveway and patio back to life. It looked like we\'d had new paving laid. Brilliant value for money and very friendly staff.',
    name: 'Aoife Brennan',
    area: 'Clontarf',
    stars: 5,
  },
  {
    quote: 'Their seasonal maintenance programme has saved us so much time. The garden always looks cared for, even when we\'re too busy to tend it ourselves.',
    name: 'Declan & Mary Walsh',
    area: 'Glasnevin',
    stars: 5,
  },
]

const AREAS = [
  'Ranelagh', 'Rathmines', 'Drumcondra', 'Blackrock', 'Dalkey', 'Howth',
  'Dun Laoghaire', 'Sandymount', 'Clontarf', 'Glasnevin', 'Phibsborough',
  'Donnybrook', 'Stillorgan', 'Foxrock', 'Malahide', 'Swords', 'Lucan',
  'Clondalkin', 'Tallaght', 'Rathfarnham', 'Terenure', 'Harold\'s Cross',
  'Ballsbridge', 'Monkstown', 'Killiney',
]

const SERVICE_OPTIONS = [
  'Lawn Care',
  'Hedge Trimming',
  'Garden Design',
  'Seasonal Maintenance',
  'Tree Surgery',
  'Power Washing',
  'General Enquiry',
]

const SUGGESTED_QUESTIONS = [
  'What services do you offer?',
  'Do you cover Blackrock?',
  'How much does lawn care cost?',
]

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function ServiceIcon({ icon, className }: { icon: string; className?: string }) {
  const cls = className || 'w-8 h-8'
  switch (icon) {
    case 'leaf': return <RiLeafLine className={cls} />
    case 'scissors': return <RiScissors2Line className={cls} />
    case 'brush': return <RiPaintBrushLine className={cls} />
    case 'sun': return <RiSunLine className={cls} />
    case 'tree': return <PiTreeFill className={cls} />
    case 'water': return <RiWaterFlashLine className={cls} />
    default: return <PiLeafFill className={cls} />
  }
}

// ─── Section Components ──────────────────────────────────────────────────────

function Navbar({ scrolled }: { scrolled: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = [
    { label: 'Services', href: '#services' },
    { label: 'About', href: '#about' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Areas', href: '#areas' },
    { label: 'Contact', href: '#contact' },
  ]

  const scrollTo = (href: string) => {
    setMobileOpen(false)
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'shadow-md bg-white/80 backdrop-blur-xl border-b border-border' : 'bg-white/60 backdrop-blur-md'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => scrollTo('#hero')} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-[0.875rem] bg-primary flex items-center justify-center">
              <PiLeafFill className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-semibold text-lg tracking-tight text-foreground">Dublin Garden Services</span>
          </button>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <button
              onClick={() => scrollTo('#contact')}
              className="px-5 py-2.5 bg-primary text-primary-foreground text-sm font-semibold rounded-[0.875rem] hover:opacity-90 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Get a Quote
            </button>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-secondary text-foreground"
          >
            {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-border shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="block w-full text-left px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('#contact')}
              className="block w-full mt-2 px-4 py-3 bg-primary text-primary-foreground text-sm font-semibold rounded-[0.875rem] text-center"
            >
              Get a Quote
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}

function HeroSection() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="hero"
      className="relative pt-24 pb-20 lg:pt-32 lg:pb-28 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, hsl(120 25% 96%) 0%, hsl(140 30% 94%) 35%, hsl(160 25% 95%) 70%, hsl(100 20% 96%) 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full mb-6">
                <PiLeafFill className="w-3.5 h-3.5" />
                Serving Dublin for 15+ Years
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-foreground leading-tight">
                Expert Gardening Services Across Dublin
              </h1>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
              From regular lawn care to complete garden transformations, our skilled team delivers exceptional results for homes and businesses across every Dublin postcode.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => scrollTo('#contact')}
                className="px-7 py-3.5 bg-primary text-primary-foreground font-semibold rounded-[0.875rem] hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg text-sm"
              >
                Get a Free Quote
              </button>
              <button
                onClick={() => scrollTo('#services')}
                className="px-7 py-3.5 bg-transparent text-primary font-semibold rounded-[0.875rem] border-2 border-primary/30 hover:border-primary/60 hover:bg-primary/5 transition-all duration-200 text-sm"
              >
                Our Services
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center relative">
            <div className="relative w-80 h-80">
              <div className="absolute inset-0 rounded-full bg-primary/5" />
              <div className="absolute top-4 left-1/2 -translate-x-1/2">
                <PiTreeFill className="w-24 h-24 text-primary/70" />
              </div>
              <div className="absolute bottom-12 left-8">
                <PiFlowerFill className="w-16 h-16 text-accent/60" />
              </div>
              <div className="absolute bottom-16 right-8">
                <PiPlantFill className="w-14 h-14 text-primary/50" />
              </div>
              <div className="absolute top-1/2 left-2 -translate-y-1/2">
                <PiLeafFill className="w-12 h-12 text-accent/40" />
              </div>
              <div className="absolute top-20 right-4">
                <PiSunFill className="w-10 h-10 text-yellow-500/50" />
              </div>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <RiLeafLine className="w-20 h-20 text-primary/30" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ServicesSection() {
  return (
    <section id="services" className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full mb-4">
            What We Do
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
            Our Services
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
            Comprehensive gardening and landscaping solutions tailored to Dublin homes and businesses. Every service delivered by experienced, fully insured professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="group p-6 bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[0.875rem] shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-[0.875rem] bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <ServiceIcon icon={service.icon} className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-foreground mb-2">{service.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
                {service.description}
              </p>
              <span className="inline-flex items-center text-sm font-medium text-primary group-hover:underline cursor-pointer">
                Learn more
                <FiChevronDown className="w-4 h-4 ml-1 -rotate-90" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AboutSection() {
  const stats = [
    { value: '15+', label: 'Years Experience' },
    { value: '500+', label: 'Gardens Maintained' },
    { value: '100%', label: 'Dublin-Based' },
  ]

  return (
    <section id="about" className="py-20 lg:py-28 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full">
              Our Story
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              About Dublin Garden Services
            </h2>
            <div className="space-y-4 text-muted-foreground" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
              <p>
                Founded over fifteen years ago, Dublin Garden Services has grown from a small local operation into one of the city&apos;s most trusted garden care providers. We are a family-run business rooted in the communities we serve, and every member of our team shares a genuine passion for horticulture and outdoor spaces.
              </p>
              <p>
                Our approach is straightforward: listen to what our customers want, provide honest advice, and deliver work to the highest standard. We understand the unique challenges of gardening in Dublin&apos;s climate, from waterlogged winter lawns to the salt-laden coastal air in areas like Howth and Dalkey.
              </p>
              <p>
                Whether you need a one-off garden clean-up or a year-round maintenance plan, we bring the same care and professionalism to every project. All our team members are fully trained, Garda-vetted, and insured, so you can have complete peace of mind.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2.5 px-4 py-2.5 bg-primary/10 rounded-full"
                >
                  <span className="text-lg font-bold text-primary">{stat.value}</span>
                  <span className="text-xs font-medium text-primary/80">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center">
            <div className="relative w-72 h-72">
              <div className="absolute inset-0 rounded-[2rem] bg-primary/5 rotate-6" />
              <div className="absolute inset-0 rounded-[2rem] bg-accent/5 -rotate-3" />
              <div className="absolute inset-4 rounded-[1.5rem] bg-white/75 backdrop-blur-[16px] border border-white/[0.18] shadow-lg flex flex-col items-center justify-center gap-4">
                <PiLeafFill className="w-16 h-16 text-primary/60" />
                <span className="font-serif text-lg font-semibold text-foreground">Est. 2009</span>
                <span className="text-sm text-muted-foreground">Dublin, Ireland</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full mb-4">
            Testimonials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
            What Our Customers Say
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
            We let our work speak for itself. Here is what homeowners across Dublin have to say about their experience with us.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, index) => (
            <div
              key={index}
              className="p-6 bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[0.875rem] shadow-md hover:shadow-lg transition-all duration-300"
            >
              <PiQuotesFill className="w-8 h-8 text-primary/20 mb-4" />
              <p className="text-sm text-foreground leading-relaxed mb-6" style={{ lineHeight: '1.55' }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
                    <FiMapPin className="w-3 h-3" />
                    {t.area}
                  </span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <PiStarFill key={i} className="w-4 h-4 text-yellow-500" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AreasSection() {
  return (
    <section id="areas" className="py-20 lg:py-28 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full mb-4">
            Coverage
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
            Areas We Serve
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
            Serving all Dublin postcodes. From the city centre to the suburbs, we bring our expertise to gardens across the greater Dublin area.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
          {AREAS.map((area) => (
            <span
              key={area}
              className="px-4 py-2 bg-secondary text-secondary-foreground text-sm font-medium rounded-full border border-border hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200 cursor-default"
            >
              {area}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    service: '',
    message: '',
  })
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = useCallback(async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.service) {
      setFormState('error')
      return
    }
    setFormState('loading')
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setFormState('success')
    setFormData({ name: '', email: '', phone: '', address: '', service: '', message: '' })
  }, [formData])

  return (
    <section id="contact" className="py-20 lg:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16">
          <div className="space-y-8">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary text-xs font-semibold rounded-full mb-4">
                Get in Touch
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
                Request a Free Quote
              </h2>
              <p className="text-muted-foreground" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
                Fill in the form and we will get back to you within 24 hours with a detailed, no-obligation quote. Alternatively, call or email us directly.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-[0.875rem] bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FiPhone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Phone</p>
                  <p className="text-sm text-muted-foreground">(01) 555 0199</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-[0.875rem] bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FiMail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Email</p>
                  <p className="text-sm text-muted-foreground">info@dublingardenservices.ie</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-[0.875rem] bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <FiMapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Address</p>
                  <p className="text-sm text-muted-foreground">Unit 4, Greenfield Business Park<br />Glasnevin, Dublin 9, D09 X4F2</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/75 backdrop-blur-[16px] border border-white/[0.18] rounded-[0.875rem] shadow-lg p-6 sm:p-8">
            {formState === 'success' ? (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <PiLeafFill className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground">Quote Request Sent</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Thank you for your enquiry. A member of our team will be in touch within 24 hours with your personalised quote.
                </p>
                <button
                  onClick={() => setFormState('idle')}
                  className="mt-4 px-5 py-2 text-sm font-medium text-primary border border-primary/30 rounded-[0.875rem] hover:bg-primary/5 transition-colors"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {formState === 'error' && (
                  <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-[0.875rem] text-sm text-destructive">
                    Please fill in your name, email, and select a service.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Name *</label>
                    <input
                      type="text"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Email *</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Phone</label>
                    <input
                      type="tel"
                      placeholder="(01) 555 0000"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-foreground">Address / Eircode</label>
                    <input
                      type="text"
                      placeholder="Dublin address or Eircode"
                      value={formData.address}
                      onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Service Needed *</label>
                  <div className="relative">
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData(prev => ({ ...prev, service: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                    >
                      <option value="">Select a service</option>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">Message</label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your garden and what you need..."
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all resize-none"
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={formState === 'loading'}
                  className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-[0.875rem] hover:opacity-90 transition-all duration-200 shadow-sm hover:shadow-md text-sm disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {formState === 'loading' ? (
                    <>
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Request Quote'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function FooterSection() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer className="bg-muted/50 border-t border-border py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <PiLeafFill className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif font-semibold text-foreground">Dublin Garden Services</span>
            </div>
            <p className="text-sm text-muted-foreground" style={{ lineHeight: '1.55' }}>
              Professional gardening and landscaping services for homes and businesses across Dublin. Fully insured, locally trusted.
            </p>
            <div className="flex gap-3 pt-2">
              <a href="#" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <BsFacebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <BsInstagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <BsTwitterX className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-foreground">Quick Links</h4>
            <div className="space-y-2">
              {['Services', 'About', 'Testimonials', 'Areas', 'Contact'].map((link) => (
                <button
                  key={link}
                  onClick={() => scrollTo(`#${link.toLowerCase()}`)}
                  className="block text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-foreground">Contact Info</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiPhone className="w-4 h-4 text-primary flex-shrink-0" />
                (01) 555 0199
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiMail className="w-4 h-4 text-primary flex-shrink-0" />
                info@dublingardenservices.ie
              </div>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <FiMapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Unit 4, Greenfield Business Park<br />Glasnevin, Dublin 9</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            Dublin Garden Services. All rights reserved. Registered in Ireland.
          </p>
        </div>
      </div>
    </footer>
  )
}

function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [sessionId, setSessionId] = useState('')

  useEffect(() => {
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMessage: ChatMessage = { role: 'user', content: text.trim() }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const result = await callAIAgent(text.trim(), AGENT_ID, { session_id: sessionId })

      let responseText = 'Sorry, I could not process your request. Please try again.'
      if (result.success && result.response) {
        responseText = result.response.result?.response
          || result.response.result?.text
          || result.response.result?.message
          || result.response.message
          || responseText
      }

      setMessages(prev => [...prev, { role: 'assistant', content: responseText }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, sessionId])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }, [input, sendMessage])

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-[80px] right-5 z-[9999] w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center"
          aria-label="Open chat"
        >
          <FiMessageCircle className="w-6 h-6" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-[80px] right-5 z-[9999] w-[340px] sm:w-[380px] h-[500px] flex flex-col bg-white/95 backdrop-blur-xl border border-border rounded-[0.875rem] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-primary text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <PiLeafFill className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Ask Us Anything</h3>
                <p className="text-xs opacity-80">Dublin Garden Services</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors"
              aria-label="Close chat"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center text-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <PiLeafFill className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">Welcome!</p>
                  <p className="text-xs text-muted-foreground">Ask us anything about our gardening services, pricing, or coverage areas.</p>
                </div>
                <div className="w-full space-y-2 pt-2">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="w-full text-left px-3 py-2 text-xs text-primary bg-primary/5 border border-primary/15 rounded-lg hover:bg-primary/10 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-[0.875rem] text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-card border border-border text-foreground rounded-bl-sm'}`}
                  style={{ lineHeight: '1.55' }}
                >
                  {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-4 py-3 bg-card border border-border rounded-[0.875rem] rounded-bl-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 py-3 border-t border-border bg-white/80">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your question..."
                className="flex-1 px-3.5 py-2.5 rounded-[0.875rem] border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all"
                disabled={isLoading}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={isLoading || !input.trim()}
                className="w-10 h-10 rounded-[0.875rem] bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-all disabled:opacity-40 flex-shrink-0"
                aria-label="Send message"
              >
                <FiSend className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function AgentInfoBar() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
      <div className="bg-card border border-border rounded-[0.875rem] p-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-green-500" />
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            <span className="font-medium text-foreground">Garden Services Chat Assistant</span>
            <span className="text-muted-foreground/40">|</span>
            <span>Powering the live chat widget</span>
            <span className="text-muted-foreground/40">|</span>
            <span className="font-mono text-[10px] text-muted-foreground/50">699390d2...111c</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar scrolled={scrolled} />
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <TestimonialsSection />
      <AreasSection />
      <ContactSection />
      <AgentInfoBar />
      <FooterSection />
      <ChatWidget />
    </div>
  )
}
