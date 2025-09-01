import { NavLink, useParams } from 'react-router-dom';

export function Navigation() {
  const { lang } = useParams();
  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex space-x-8">
            <NavLink
              to={`/${lang}/app`}
              end
              className={({ isActive }) =>
                `text-gray-700 hover:text-blue-500 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive ? 'text-blue-500' : ''
                }`
              }
            >
              Users
            </NavLink>
            <NavLink
              to={`/${lang}/app/orders`}
              className={({ isActive }) =>
                `text-gray-700 hover:text-blue-500 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive ? 'text-blue-500' : ''
                }`
              }
            >
              Orders
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}