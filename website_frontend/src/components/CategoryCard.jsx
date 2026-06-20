import { Link } from 'react-router-dom';

const CategoryCard = ({ category }) => {
  return (
    <Link 
      to={`/events?category=${category.name.toLowerCase()}`} 
      className="block relative h-64 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer"
    >
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
        style={{
          backgroundImage: `url('${category.image}')`,
        }}
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-all duration-300" />

      {/* Content - Bottom Left */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h3 className="text-2xl font-bold">
          {category.name}
        </h3>
        <p className="text-white/80 text-sm">
          {category.count} events
        </p>
      </div>
    </Link>
  );
};

export default CategoryCard;