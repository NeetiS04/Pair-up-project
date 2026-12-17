import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Trophy,
  Compass,
  Dumbbell,
  Gamepad2,
  BookOpen,
  Music,
  Film,
  UserPlus,
  Search,
  MessageCircleHeart,
  ShieldCheck,
  Zap,
  Star,
  Calendar,
} from 'lucide-react';
import api from '../api/axios';
import ActivityCard from '../components/ActivityCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const CATEGORY_CARDS = [
  { name: 'Sports', icon: Trophy, desc: 'Badminton, football, tennis & more' },
  { name: 'Travel', icon: Compass, desc: 'Treks, road trips & city walks' },
  { name: 'Fitness', icon: Dumbbell, desc: 'Runs, yoga, gym & cycling' },
  { name: 'Gaming', icon: Gamepad2, desc: 'Co-op squads & board games' },
  { name: 'Learning', icon: BookOpen, desc: 'Study jams, coding & languages' },
  { name: 'Music', icon: Music, desc: 'Jam circles, vocals & gigs' },
  { name: 'Entertainment', icon: Film, desc: 'Cinema, comedy & events' },
];

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [featuredActivities, setFeaturedActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/activities?status=upcoming&limit=6');
        setFeaturedActivities(data.activities || []);
      } catch {
        setFeaturedActivities([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              <span>Real-world hobbies, real connections</span>
            </div>
            <h1 className="hero-title">
              Find Your People. <span>Share Your Passion.</span>
            </h1>
            <p className="hero-subtitle">
              Never skip a morning run, badminton match, weekend trek, or study jam because you
              didn’t have company. PairUp matches you with vetted local partners who share your
              interests, skill level, and schedule.
            </p>
            <div className="hero-cta">
              <Link to={isAuthenticated ? '/find-partner' : '/register'} className="btn btn-primary btn-lg">
                Find a Partner <ArrowRight size={18} />
              </Link>
              <Link to="/explore" className="btn btn-secondary btn-lg">
                Explore Activities
              </Link>
              <Link to="/create-activity" className="btn btn-outline btn-lg">
                Host an Activity
              </Link>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>7+ Categories</strong>
                <span>Sports to Learning</span>
              </div>
              <div className="hero-metric">
                <strong>Smart Matching</strong>
                <span>Interests, City & Time</span>
              </div>
              <div className="hero-metric">
                <strong>Trusted Reviews</strong>
                <span>Verified Partner Ratings</span>
              </div>
            </div>
          </div>

          <div className="hero-showcase">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <div>
                <span className="badge badge-purple" style={{ marginBottom: 6 }}>
                  Smart Partner Match
                </span>
                <h3 style={{ fontSize: '1.15rem' }}>Weekend Activity Feed</h3>
              </div>
              <Calendar size={20} color="var(--purple-700)" />
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              {loading ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--grey-500)' }}>
                  Loading live activities...
                </div>
              ) : featuredActivities.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--grey-500)' }}>
                  No upcoming activities yet. Host the first one!
                </div>
              ) : (
                featuredActivities.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    onClick={() => navigate(`/activities/${item._id}`)}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--grey-200)',
                      background: 'var(--grey-50)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--grey-500)', marginTop: 2 }}>
                        {item.location} • {item.time} • {item.participants?.length || 0}/
                        {item.maxParticipants} joined
                      </div>
                    </div>
                    <span className="badge badge-purple">{item.category}</span>
                  </div>
                ))
              )}
            </div>

            <div
              style={{
                marginTop: 18,
                padding: 14,
                borderRadius: 12,
                background: 'linear-gradient(135deg, var(--purple-900), var(--purple-700))',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Ready to team up?</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--lavender-100)' }}>
                  Accept requests & chat directly inside PairUp
                </div>
              </div>
              <Link to="/find-partner" className="btn btn-secondary btn-sm">
                Match Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Popular Categories</span>
              <h2 className="section-title">Every Passion Has a Crew</h2>
              <p className="section-desc">
                Jump straight into activities across seven vibrant community categories.
              </p>
            </div>
            <Link to="/explore" className="btn btn-outline">
              Browse All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="category-grid">
            {CATEGORY_CARDS.map(({ name, icon: Icon, desc }) => (
              <Link
                key={name}
                to={`/explore?category=${encodeURIComponent(name)}`}
                className="category-tile"
              >
                <div className="category-icon-box">
                  <Icon size={24} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 4 }}>
                    {name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--grey-500)', lineHeight: 1.35 }}>
                    {desc}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live Featured Activities */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Explore Activities</span>
              <h2 className="section-title">Upcoming Activities Near You</h2>
              <p className="section-desc">
                Real activities hosted by community members—join a spot or create your own.
              </p>
            </div>
            <Link to="/explore" className="btn btn-primary">
              View All Activities <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading upcoming activities..." />
          ) : featuredActivities.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <h3 style={{ marginBottom: 8 }}>No upcoming activities yet</h3>
              <p style={{ color: 'var(--grey-600)', marginBottom: 20 }}>
                Be the first to host an activity and invite partners!
              </p>
              <Link to="/create-activity" className="btn btn-primary">
                Create Activity
              </Link>
            </div>
          ) : (
            <div className="grid-3">
              {featuredActivities.map((activity) => (
                <ActivityCard key={activity._id} activity={activity} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 44px' }}>
            <span className="section-kicker">How It Works</span>
            <h2 className="section-title">From Solo Idea to Shared Experience</h2>
            <p className="section-desc" style={{ margin: '10px auto 0' }}>
              Four simple steps to find compatible partners and make plans happen.
            </p>
          </div>

          <div className="grid-4">
            {[
              {
                step: '01',
                icon: UserPlus,
                title: 'Build Your Profile',
                desc: 'Share your interests, skills, city, and weekly availability so others can discover you.',
              },
              {
                step: '02',
                icon: Search,
                title: 'Explore or Match',
                desc: 'Browse local activities or get smart partner recommendations ranked by compatibility.',
              },
              {
                step: '03',
                icon: MessageCircleHeart,
                title: 'Pair Up & Chat',
                desc: 'Send a partner request. Once accepted, coordinate plans seamlessly in built-in chat.',
              },
              {
                step: '04',
                icon: Star,
                title: 'Meet & Review',
                desc: 'Show up, share your passion, and leave trusted reviews to grow your community reputation.',
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="card card-hover">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 18,
                  }}
                >
                  <div className="category-icon-box">
                    <Icon size={22} />
                  </div>
                  <span
                    style={{
                      fontWeight: 800,
                      fontSize: '1.25rem',
                      color: 'var(--lavender-200)',
                    }}
                  >
                    {step}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{title}</h3>
                <p style={{ color: 'var(--grey-600)', fontSize: '0.9rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose PairUp */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Why Choose PairUp</span>
              <h2 className="section-title">Designed for Meaningful Partnerships</h2>
            </div>
          </div>

          <div className="grid-3">
            {[
              {
                icon: Zap,
                title: 'Compatibility-First Matching',
                desc: 'We match based on shared hobbies, exact location, and real availability—not random feeds.',
              },
              {
                icon: ShieldCheck,
                title: 'Consent & Anti-Spam Requests',
                desc: 'No unsolicited DMs. Messaging unlocks only after both partners mutually accept a request.',
              },
              {
                icon: Star,
                title: 'Community Trust & Ratings',
                desc: 'Transparent ratings and activity reviews ensure reliable, punctual, and friendly meetups.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="card"
                style={{ background: 'var(--lavender-50)', borderColor: 'var(--lavender-200)' }}
              >
                <div
                  className="category-icon-box"
                  style={{ background: 'var(--white)', marginBottom: 16 }}
                >
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{title}</h3>
                <p style={{ color: 'var(--grey-600)', fontSize: '0.92rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
