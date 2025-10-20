import { Link, useLocation } from "react-router-dom"

const NavButton = ({name}) => {
  const route = name.toLowerCase() === 'home' ? '/' : `/${name.toLowerCase()}`;
  const location = useLocation();
  const isActive = location.pathname === route || (route === '/' && location.pathname === '/dashboard');

  return (
    <Link to={route}>
      <div className={`h-12 w-full flex items-center rounded-lg transition duration-300 ease-in-out ${
        isActive
          ? 'bg-green-500 dark:bg-green-700 text-white'
          : 'hover:bg-green-400 dark:hover:bg-green-600 text-slate-800 dark:text-gray-200'
      }`}>
        <h2 className="text-lg font-semibold pl-3 font-sans">{name}</h2>
      </div>
    </Link>
  )
}

export default NavButton