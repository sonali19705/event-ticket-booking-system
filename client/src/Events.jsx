import React, { useEffect, useState } from 'react';

import {
  EventArt,
  Empty,
  Icon,
  money,
  dateLabel,
  hasStarted,
  ErrorNote
} from './components.jsx';

const emptyFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: ''
};

const categories = [
  'Concert',
  'Conference',
  'Sports',
  'Theatre',
  'Workshop',
  'Other'
];

// Individual event card
function EventCard({ event, onBook, canBook }) {
  const started = hasStarted(event);
  const sold = event.seatsAvailable === 0;

  return (
    <article className="event-card">

      {/* Event artwork */}
      <div className="art-wrap">
        <EventArt event={event} />

        <span className="category-chip">
          {event.category}
        </span>

        <span className={`availability ${sold ? 'sold' : ''}`}>
          {started
            ? 'Started'
            : sold
              ? 'Sold out'
              : event.seatsAvailable <= 10
                ? 'Selling fast'
                : 'Available'}
        </span>
      </div>

      {/* Event information */}
      <div className="event-content">

        <span className="event-code">
          {event.eventCode}
        </span>

        <h3>{event.name}</h3>

        <div className="event-meta">

          <span>
            <Icon name="calendar" size={16} />
            {dateLabel(event.dateTime)}
          </span>

          <span>
            <Icon name="pin" size={16} />
            {event.venue}
          </span>

          <span>
            <Icon name="users" size={16} />
            {event.seatsAvailable} seat
            {event.seatsAvailable === 1 ? '' : 's'} left
          </span>

        </div>

        {/* Ticket price and booking action */}
        <div className="event-bottom">

          <div>
            <small>PER TICKET</small>
            <strong>{money(event.ticketPrice)}</strong>
          </div>

          {/* Only customers can book tickets */}
          {canBook && (
            <button
              className="btn primary compact"
              disabled={started || sold}
              onClick={() => onBook(event)}
            >
              {started
                ? 'Started'
                : sold
                  ? 'Sold out'
                  : 'Book'}

              <Icon name="arrow" size={16} />
            </button>
          )}

        </div>

      </div>
    </article>
  );
}

// Main events page
export default function Events({
  api,
  version,
  onBook,
  canBook
}) {
  const [filters, setFilters] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [, tick] = useState(0);

  // Refresh time-dependent event status
  useEffect(() => {
    const timer = setInterval(() => {
      tick((v) => v + 1);
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  // Fetch events and periodically refresh inventory
useEffect(() => {
  const controller = new AbortController();

  async function fetchEvents(initialLoad = false) {
    if (initialLoad) {
      setLoading(true);
    }

    try {
      const query = new URLSearchParams(
        Object.entries(applied).filter(
          ([, value]) => value !== ''
        )
      );

      const endpoint = query.size
        ? '/events/search?' + query
        : '/events';

      const data = await api(endpoint, {
        signal: controller.signal
      });

      if (!controller.signal.aborted) {
        setEvents(data);
        setError('');
      }

    } catch (error) {
      if (
        error.name !== 'AbortError' &&
        !controller.signal.aborted
      ) {
        setError(error.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  // Fetch when dashboard opens
  fetchEvents(true);

  // Refresh every 10 seconds
  const interval = setInterval(() => {
    fetchEvents();
  }, 10000);

  return () => {
    controller.abort();
    clearInterval(interval);
  };

}, [api, applied, version]);

  // Update filter values
  const set = (key, val) => {
    setFilters((prev) => ({
      ...prev,
      [key]: val
    }));
  };

  // Reset all filters
  function reset() {
    setFilters({ ...emptyFilters });
    setApplied({ ...emptyFilters });
  }

  return (
    <>

      {/* Hero section */}
      <section className="hero">

        <div className="hero-copy">

          <span className="eyebrow light">
            <span className="small-dot" />
            THE CITY IS CALLING
          </span>

          <h1>
            Make time for
            <br />
            something <em>good.</em>
          </h1>

          <p>
            Discover your next favorite experience.
            Live music, sport, learning and more —
            all a ticket away.
          </p>

          <a className="btn hero-btn" href="#discover">
            Explore events
            <Icon name="arrow" />
          </a>

        </div>

        {/* Hero illustration */}
        <div className="hero-art" aria-hidden="true">
          <svg viewBox="0 0 440 280" fill="none">

            <circle
              cx="265"
              cy="140"
              r="123"
              stroke="#d5e2cc"
              strokeOpacity=".2"
            />

            <circle
              cx="265"
              cy="140"
              r="95"
              stroke="#d5e2cc"
              strokeOpacity=".32"
            />

            <circle
              cx="265"
              cy="140"
              r="64"
              stroke="#d5e2cc"
              strokeOpacity=".25"
            />

            <path
              d="M40 180 150 52c15-17 33-16 50-1l144 126c16 15 17 34 2 51l-40 46H100Z"
              fill="#ec8c70"
              opacity=".5"
            />

            <g transform="translate(110 48) rotate(12 125 80)">

              <rect
                x="0"
                y="0"
                width="250"
                height="160"
                rx="17"
                fill="#d6f084"
              />

              <path
                d="M176 0V160"
                stroke="#17313b"
                strokeWidth="2"
                strokeDasharray="5 7"
              />

              <circle
                cx="176"
                cy="0"
                r="12"
                fill="#142d3b"
              />

              <circle
                cx="176"
                cy="160"
                r="12"
                fill="#142d3b"
              />

              <text
                x="20"
                y="32"
                fill="#142d3b"
                fontSize="10"
                fontWeight="700"
                letterSpacing="2"
              >
                EVENTEASE LIVE
              </text>

              <text
                x="20"
                y="76"
                fill="#142d3b"
                fontSize="33"
                fontWeight="900"
              >
                GOOD
              </text>

              <text
                x="20"
                y="112"
                fill="#142d3b"
                fontSize="33"
                fontWeight="900"
              >
                TIMES.
              </text>

              <text
                x="20"
                y="140"
                fill="#142d3b"
                fontSize="10"
                fontWeight="700"
              >
                YOUR CITY / YOUR CHOICE
              </text>

              <path
                d="M194 38h37m-37 5h37m-37 6h37m-37 9h37m-37 4h37m-37 7h37m-37 6h37m-37 12h37m-37 4h37m-37 10h37m-37 5h37m-37 6h37"
                stroke="#142d3b"
                strokeWidth="2"
              />

            </g>

            <path
              d="m57 54 9 19 20 8-20 8-9 18-9-18-19-8 19-8zM390 33l5 13 14 5-14 5-5 14-5-14-13-5 13-5Z"
              fill="#e9efdc"
            />

          </svg>
        </div>

      </section>

      {/* Discover events section */}
      <section id="discover" className="discover-section">

        <div className="section-head">

          <div>
            <span className="eyebrow">
              FIND YOUR NEXT MOMENT
            </span>

            <h2>Upcoming events</h2>

            <p className="muted">
              Find something worth stepping out for.
            </p>
          </div>

          <span className="count-pill">
            {loading
              ? 'Loading…'
              : `${events.length} event${events.length === 1 ? '' : 's'}`}
          </span>

        </div>

        {/* Search and filter form */}
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied({ ...filters });
          }}
        >

          <div className="filter-main">

            {/* Search by event name */}
            <label className="search-field">

              <Icon name="search" />

              <input
                aria-label="Search by event name"
                value={filters.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Search events by name"
              />

            </label>

            {/* Category filter */}
            <input
              className="category-filter"
              aria-label="Category"
              list="filter-categories"
              placeholder="All categories"
              value={filters.category}
              onChange={(e) => set('category', e.target.value)}
            />

            <datalist id="filter-categories">
              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                />
              ))}
            </datalist>

            {/* Advanced filter toggle */}
            <button
              type="button"
              className={`btn secondary filter-toggle ${
                showFilters ? 'selected' : ''
              }`}
              aria-expanded={showFilters}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Icon name="filter" />
              More filters
            </button>

            <button type="submit" className="btn primary">
              Search
            </button>

            <button
              type="button"
              className="link-btn"
              onClick={reset}
            >
              Clear
            </button>

          </div>

          {/* Advanced filters */}
          {showFilters && (
            <div className="advanced-filters">

              <label>
                Venue

                <input
                  value={filters.venue}
                  onChange={(e) => set('venue', e.target.value)}
                  placeholder="Search venue"
                />
              </label>

              <label>
                From date

                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => set('startDate', e.target.value)}
                />
              </label>

              <label>
                To date

                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => set('endDate', e.target.value)}
                />
              </label>

              <label>
                Min price (₹)

                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={filters.minPrice}
                  onChange={(e) => set('minPrice', e.target.value)}
                  placeholder="0"
                />
              </label>

              <label>
                Max price (₹)

                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={filters.maxPrice}
                  onChange={(e) => set('maxPrice', e.target.value)}
                  placeholder="Any"
                />
              </label>

            </div>
          )}

        </form>

        {/* API error */}
        <ErrorNote message={error} />

        {/* Loading state */}
        {loading ? (
          <div className="event-grid">

            {[1, 2, 3].map((x) => (
              <div key={x} className="skeleton" />
            ))}

          </div>

        ) : !error && events.length === 0 ? (

          /* Empty state */
          <Empty
            title="No events found"
            message="Try a different search or clear your filters."
            action={
              <button
                className="btn secondary"
                onClick={reset}
              >
                Clear filters
              </button>
            }
          />

        ) : !error && (

          /* Display event cards */
          <div className="event-grid">

            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={onBook}
                canBook={canBook}
              />
            ))}

          </div>

        )}

      </section>
    </>
  );
}