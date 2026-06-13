export const sampleAgents = [
  {
    id: 'agent-1',
    full_name: 'Michael Carter',
    email: 'michael@estatehub.com',
    phone: '+1 (555) 234-5678',
    bio: 'Specializing in luxury homes and investment properties with 10+ years of experience.',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    role: 'admin',
    is_visible_on_team_page: true
  },
  {
    id: 'agent-2',
    full_name: 'Sarah Johnson',
    email: 'sarah@estatehub.com',
    phone: '+1 (555) 345-6789',
    bio: 'Expert in first-time homebuyer programs and residential properties.',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    role: 'agent',
    is_visible_on_team_page: true
  },
  {
    id: 'agent-3',
    full_name: 'David Williams',
    email: 'david@estatehub.com',
    phone: '+1 (555) 456-7890',
    bio: 'Commercial real estate specialist with expertise in retail and office spaces.',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    role: 'agent',
    is_visible_on_team_page: true
  }
]

export const sampleListings = [
  {
    id: 'listing-1',
    title: 'Luxury Waterfront Villa',
    description: 'Stunning waterfront property with breathtaking ocean views. This beautifully designed villa features an open floor plan, gourmet kitchen, and expansive outdoor entertaining areas.',
    price: 1250000,
    address: '123 Ocean Drive',
    city: 'Miami',
    state: 'FL',
    bedrooms: 5,
    bathrooms: 4,
    size_sqft: 4200,
    property_type: 'house',
    listing_type: 'sale',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80'
    ],
    features: ['Swimming Pool', 'Ocean View', 'Private Dock', 'Smart Home', 'Wine Cellar', '3-Car Garage'],
    assigned_agent_id: 'agent-1',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-2',
    title: 'Modern Downtown Apartment',
    description: 'Sleek and stylish apartment in the heart of downtown. Walking distance to restaurants, shops, and entertainment. Features floor-to-ceiling windows with city views.',
    price: 3500,
    address: '456 Main Street, Unit 12B',
    city: 'New York',
    state: 'NY',
    bedrooms: 2,
    bathrooms: 2,
    size_sqft: 1100,
    property_type: 'apartment',
    listing_type: 'rent',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80'
    ],
    features: ['City View', 'Gym', 'Concierge', 'Rooftop Terrace', 'In-Unit Laundry'],
    assigned_agent_id: 'agent-2',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-3',
    title: 'Charming Suburban Family Home',
    description: 'Perfect family home in a quiet suburban neighborhood. Features a large backyard, updated kitchen, and excellent school district. Move-in ready condition.',
    price: 485000,
    address: '789 Maple Avenue',
    city: 'Chicago',
    state: 'IL',
    bedrooms: 4,
    bathrooms: 3,
    size_sqft: 2800,
    property_type: 'house',
    listing_type: 'sale',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'
    ],
    features: ['Large Backyard', 'Updated Kitchen', 'Hardwood Floors', 'Two-Car Garage', 'Fireplace'],
    assigned_agent_id: 'agent-2',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-4',
    title: 'Prime Commercial Office Space',
    description: 'Professional office space in a prime business district location. Modern amenities, high-speed internet, and 24/7 access. Perfect for growing businesses.',
    price: 8500,
    address: '101 Business Plaza, Suite 500',
    city: 'Los Angeles',
    state: 'CA',
    bedrooms: 0,
    bathrooms: 2,
    size_sqft: 3500,
    property_type: 'commercial',
    listing_type: 'rent',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80'
    ],
    features: ['Conference Rooms', 'High-Speed Internet', '24/7 Security', 'Parking', 'Reception Area'],
    assigned_agent_id: 'agent-3',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-5',
    title: 'Cozy Studio Apartment',
    description: 'Efficient and modern studio apartment perfect for young professionals. Fully furnished option available. Close to public transportation and amenities.',
    price: 1800,
    address: '222 Oak Street, Apt 3A',
    city: 'Chicago',
    state: 'IL',
    bedrooms: 1,
    bathrooms: 1,
    size_sqft: 550,
    property_type: 'apartment',
    listing_type: 'rent',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80'
    ],
    features: ['Fully Furnished Option', 'Pet Friendly', 'Laundry On-Site', 'Bike Storage'],
    assigned_agent_id: 'agent-2',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-6',
    title: 'Beachfront Land Opportunity',
    description: 'Rare beachfront land parcel with direct ocean access. Perfect for building your dream home or investment development. All utilities at the lot line.',
    price: 750000,
    address: '555 Coastal Highway',
    city: 'Miami',
    state: 'FL',
    bedrooms: 0,
    bathrooms: 0,
    size_sqft: 15000,
    property_type: 'land',
    listing_type: 'sale',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80'
    ],
    features: ['Beachfront', 'Ocean Access', 'All Utilities Available', 'Zoning Approved'],
    assigned_agent_id: 'agent-1',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-7',
    title: 'Historic Brownstone Townhouse',
    description: 'Beautifully restored historic brownstone with original architectural details. Located in a prestigious neighborhood, this home combines classic charm with modern updates.',
    price: 1850000,
    address: '78 Heritage Lane',
    city: 'New York',
    state: 'NY',
    bedrooms: 4,
    bathrooms: 3,
    size_sqft: 3200,
    property_type: 'house',
    listing_type: 'sale',
    status: 'sold',
    images: [
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&q=80'
    ],
    features: ['Historic Details', 'Private Garden', 'Chef Kitchen', 'Library', 'Wine Room'],
    assigned_agent_id: 'agent-1',
    created_at: new Date().toISOString()
  },
  {
    id: 'listing-8',
    title: 'Hillside Contemporary Home',
    description: 'Stunning contemporary home perched on a hillside with panoramic city views. Designed by an award-winning architect, this home is a masterpiece of modern living.',
    price: 2200000,
    address: '1010 Summit Drive',
    city: 'Los Angeles',
    state: 'CA',
    bedrooms: 5,
    bathrooms: 5,
    size_sqft: 5500,
    property_type: 'house',
    listing_type: 'sale',
    status: 'available',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80'
    ],
    features: ['Infinity Pool', 'City Views', 'Home Theater', 'Smart Home', 'Guest Suite', 'Solar Panels'],
    assigned_agent_id: 'agent-3',
    created_at: new Date().toISOString()
  }
]
