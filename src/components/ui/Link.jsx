import { useApp } from '../../context/AppContext.jsx';

export function Link({ href, to, onClick, children, className = '', ...props }) {
  const { navigate } = useApp();
  const target = to || href || '/';

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      props.target === '_blank'
    ) {
      return;
    }
    if (typeof target === 'string' && (target.startsWith('http') || target.startsWith('mailto:'))) {
      return;
    }
    e.preventDefault();
    navigate(target);
  };

  return (
    <a href={target} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

export default Link;
