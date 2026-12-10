import { useEffect, useRef, useState, useCallback } from 'react';
import { creators } from '../../data.js';

function useCountUp(target, delay = 600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const step = Math.ceil(target / 40);
      const intervalId = setInterval(() => {
        setValue(current => {
          const next = Math.min(current + step, target);
          if (next >= target) clearInterval(intervalId);
          return next;
        });
      }, 28);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [target, delay]);

  return value;
}

function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    let points = [];
    let width;
    let height;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function makePoint() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.3,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.45 + 0.1,
      };
    }

    function loop() {
      ctx.clearRect(0, 0, width, height);

      points.forEach(point => {
        point.x += point.vx;
        point.y += point.vy;

        if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) {
          Object.assign(point, makePoint(), {
            x: Math.random() * width,
            y: Math.random() * height,
          });
        }

        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(37,99,235,${point.a * 0.5})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(loop);
    }

    resize();
    for (let i = 0; i < 70; i += 1) points.push(makePoint());

    window.addEventListener('resize', resize);
    loop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas id="bs-bgCanvas" ref={canvasRef} />;
}

function Toast({ msg, visible }) {
  return (
    <div className={`app-toast${visible ? ' s-show' : ''}`}>
      <i className="fas fa-check-circle"></i>
      <span>{msg}</span>
    </div>
  );
}

function CreatorCard({ creator, creatorIndex, onOpen, delay }) {
  const ref = useRef(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => ref.current?.classList.add('s-visible'), delay);
    return () => clearTimeout(timeoutId);
  }, [delay]);

  const maxBrands = 6;
  const extra = creator.brands.length - maxBrands;

  return (
    <div className="gr-card anim-reveal" ref={ref} onClick={() => onOpen(creatorIndex, 0)}>
      <img className="gr-img" src={creator.image} alt={creator.name} />
      <div className="gr-badge">
        <div className="gr-logo"><img src="/images/logo-light.svg" alt="logo" /></div>
        <div className="gr-text">A Collab Media</div>
      </div>
      <div className="gr-overlay">
        <div className="gr-namerow">
          <div className="gr-name">{creator.name}</div>
          <div className="gr-verified"><i className="fas fa-check-circle"></i></div>
        </div>
        <div className="gr-metarow">
          <span className="gr-pill">{creator.impressions} Reach</span>
          <span className="gr-pill ac">{creator.category}</span>
        </div>
        <div className="gr-brandrow">
          {creator.brands.slice(0, maxBrands).map((brand, brandIndex) => (
            <div
              key={brand.name}
              className="gr-avatar"
              data-tip={brand.name}
              onClick={event => {
                event.stopPropagation();
                onOpen(creatorIndex, brandIndex);
              }}
            >
              <img src={brand.url} alt={brand.name} />
            </div>
          ))}
          {extra > 0 && (
            <div
              className="gr-more"
              onClick={event => {
                event.stopPropagation();
                onOpen(creatorIndex, maxBrands);
              }}
            >
              +{extra}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ShowcasePanel({ creatorIdx, brandIdx, onClose, onBrandChange }) {
  const creator = creators[creatorIdx];
  const brand = creator.brands[brandIdx];
  const trackRef = useRef(null);

  useEffect(() => {
    const element = trackRef.current;
    if (!element) return undefined;

    let down = false;
    let startX;
    let scrollLeft;

    const onMouseDown = event => {
      down = true;
      startX = event.pageX - element.offsetLeft;
      scrollLeft = element.scrollLeft;
    };
    const onMouseLeave = () => { down = false; };
    const onMouseUp = () => { down = false; };
    const onMouseMove = event => {
      if (!down) return;
      event.preventDefault();
      element.scrollLeft = scrollLeft - (event.pageX - element.offsetLeft - startX);
    };

    element.addEventListener('mousedown', onMouseDown);
    element.addEventListener('mouseleave', onMouseLeave);
    element.addEventListener('mouseup', onMouseUp);
    element.addEventListener('mousemove', onMouseMove);

    return () => {
      element.removeEventListener('mousedown', onMouseDown);
      element.removeEventListener('mouseleave', onMouseLeave);
      element.removeEventListener('mouseup', onMouseUp);
      element.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  useEffect(() => {
    trackRef.current?.scrollTo({ left: Math.max(0, brandIdx * 78 - 60), behavior: 'smooth' });
  }, [brandIdx]);

  return (
    <div className="sp-section s-show" id="bs-showcase">
      <div className="sp-closebar">
        <button className="sp-closebtn" onClick={onClose}>
          <i className="fas fa-times"></i> Close
        </button>
      </div>
      <div className="sp-panel">
        <div className="sp-imgwrap">
          <img src={creator.image} alt={creator.name} />
          <div className="sp-badge">{creator.category}</div>
        </div>
        <div className="sp-info">
          <div>
            <div className="sp-cname">{creator.name}</div>
            <div className="sp-cmeta">
              <i className="fas fa-bolt" style={{ color: 'var(--accent)', fontSize: '.7rem' }}></i>
              {creator.impressions} Reach
              <span className="meta-sep"></span>
              <i className="fas fa-tag" style={{ fontSize: '.65rem', color: 'var(--text-3)' }}></i>
              {creator.category}
            </div>
          </div>
          <div className="sc-bcard">
            <div className="sc-blogo"><img src={brand.url} alt={brand.name} /></div>
            <div className="sc-btext">
              <div className="sc-bname">{brand.name}</div>
              <div className="sc-bdesc">{brand.desc}</div>
              <div className="sp-reach">
                <i className="fas fa-bolt"></i>
                <span>{creator.impressions} Campaign Reach</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cr-carousel">
        <button className="cr-nav" disabled={brandIdx === 0} onClick={() => onBrandChange(brandIdx - 1)}>
          <i className="fas fa-chevron-left"></i>
        </button>
        <div className="cr-track" ref={trackRef}>
          <div className="cr-inner">
            {creator.brands.map((item, index) => (
              <div key={item.name} className={`cr-chip${index === brandIdx ? ' s-active' : ''}`} onClick={() => onBrandChange(index)}>
                <img src={item.url} alt={item.name} title={item.name} />
              </div>
            ))}
          </div>
        </div>
        <button className="cr-nav" disabled={brandIdx === creator.brands.length - 1} onClick={() => onBrandChange(brandIdx + 1)}>
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      <div className="cr-dots">
        {creator.brands.map((item, index) => (
          <div key={item.name} className={`cr-dot${index === brandIdx ? ' s-active' : ''}`} onClick={() => onBrandChange(index)} />
        ))}
      </div>
    </div>
  );
}

export default function BrandShowcase() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('default');
  const [showcase, setShowcase] = useState(null);
  const [toast, setToast] = useState({ msg: '', visible: false });
  const toastTimer = useRef(null);
  const showcaseRef = useRef(null);

  const totalCreators = creators.length;
  const totalBrands = creators.reduce((acc, creator) => acc + creator.brands.length, 0);
  const statCreators = useCountUp(totalCreators);
  const statBrands = useCountUp(totalBrands);
  const categories = ['all', ...new Set(creators.map(creator => creator.category))];

  const displayed = (() => {
    let results = creators.filter(creator => {
      const categoryOk = filter === 'all' || creator.category === filter;
      const query = search.toLowerCase().trim();
      const queryOk = !query || creator.name.toLowerCase().includes(query) || creator.brands.some(brand => brand.name.toLowerCase().includes(query));
      return categoryOk && queryOk;
    });

    if (sort === 'reach-h') results = [...results].sort((a, b) => b.reachNum - a.reachNum);
    else if (sort === 'reach-l') results = [...results].sort((a, b) => a.reachNum - b.reachNum);
    else if (sort === 'name') results = [...results].sort((a, b) => a.name.localeCompare(b.name));

    return results;
  })();

  const showToast = useCallback(msg => {
    setToast({ msg, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(current => ({ ...current, visible: false })), 2400);
  }, []);

  const openShowcase = useCallback((creatorIdx, brandIdx) => {
    setShowcase({ creatorIdx, brandIdx });
    setTimeout(() => showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    showToast(`Viewing ${creators[creatorIdx].brands[brandIdx].name}`);
  }, [showToast]);

  const hideShowcase = () => setShowcase(null);

  useEffect(() => {
    const handler = event => {
      if (!showcase) return;
      const creator = creators[showcase.creatorIdx];

      if (event.key === 'ArrowLeft' && showcase.brandIdx > 0) {
        setShowcase(current => ({ ...current, brandIdx: current.brandIdx - 1 }));
      }

      if (event.key === 'ArrowRight' && showcase.brandIdx < creator.brands.length - 1) {
        setShowcase(current => ({ ...current, brandIdx: current.brandIdx + 1 }));
      }

      if (event.key === 'Escape') hideShowcase();
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [showcase]);

  return (
    <>
      <ParticleCanvas />
      <div className="pg-wrap">
        <header className="h-section">
          <div className="h-eyebrow"><span className="h-dot"></span>Success Stories</div>
          <h1 className="h-title" style={{ fontSize: '3.2rem' }}>Creators winning campaigns.<br /><span>Powered by ACOLLABMEDIA.</span></h1>
          <p className="h-sub">Get inspired by top-tier creators who successfully landed premium brand collaborations and grew their reach through our marketplace.</p>
          <div className="kpi-bar">
            <div className="kpi-item"><span className="kpi-val">{statCreators}</span><span className="kpi-cap">Creators</span></div>
            <div className="kpi-sep"></div>
            <div className="kpi-item"><span className="kpi-val">{statBrands}</span><span className="kpi-cap">Live Collabs</span></div>
            <div className="kpi-sep"></div>
            <div className="kpi-item"><span className="kpi-val">10M+</span><span className="kpi-cap">Total Reach</span></div>
          </div>
        </header>

        <div className="fl-row">
          <div className="fl-search">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search creator or brand..."
              autoComplete="off"
              value={search}
              onChange={event => {
                setSearch(event.target.value);
                hideShowcase();
              }}
            />
          </div>
          <div className="fl-chips">
            {categories.map(category => (
              <div
                key={category}
                className={`fl-chip${filter === category ? ' s-active' : ''}`}
                onClick={() => {
                  setFilter(category);
                  hideShowcase();
                }}
              >
                {category === 'all' ? 'All' : category}
              </div>
            ))}
          </div>
          <div className="fl-sort">
            <select value={sort} onChange={event => setSort(event.target.value)}>
              <option value="default">Sort: Default</option>
              <option value="reach-h">Reach: High to Low</option>
              <option value="reach-l">Reach: Low to High</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>
          <div className="fl-count">{displayed.length} creator{displayed.length !== 1 ? 's' : ''}</div>
        </div>

        <div className="gr-grid">
          {displayed.length === 0 ? (
            <div className="empty-view">
              <i className="fas fa-search"></i>
              <p>No creators found. Try a different search.</p>
            </div>
          ) : (
            displayed.map((creator, index) => {
              const creatorIndex = creators.indexOf(creator);
              return (
                <CreatorCard
                  key={creator.name}
                  creator={creator}
                  creatorIndex={creatorIndex}
                  onOpen={openShowcase}
                  delay={index * 75 + 80}
                />
              );
            })
          )}
        </div>

        <div className={`sg-divider${showcase ? ' s-show' : ''}`}>
          <div className="sg-line"></div>
          <span className="sg-lbl">Collaboration Detail</span>
          <div className="sg-line"></div>
        </div>

        <div ref={showcaseRef}>
          {showcase && (
            <ShowcasePanel
              creatorIdx={showcase.creatorIdx}
              brandIdx={showcase.brandIdx}
              onClose={hideShowcase}
              onBrandChange={index => setShowcase(current => ({ ...current, brandIdx: index }))}
            />
          )}
        </div>
      </div>

      <Toast msg={toast.msg} visible={toast.visible} />
    </>
  );
}
