/*
 * Pet Glam Spa — salons and service data (checked against both Square locations)
 * Booking links are built per salon: SQUARE/location/<salon square id>/services/<service id>
 * Service IDs are shared by every salon in the same Square account.
 */
(function () {
  const SQUARE = 'https://book.squareup.com/appointments/8urjf99qd2w5ci';

  // open: [opening hour, closing hour] by weekday, 0 = Sunday
  const week = { 0: [9, 13], 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 18] };
  // Holidays: 'YYYY-MM-DD': null = closed, or [opening hour, closing hour]
  // /api/hours replaces week and special with what is on the Google Business Profile of each spa.
  const special = { '2027-01-01': null };

  const salons = [
    { id: 'tampa', slug: 'tampa-heights', name: 'Tampa Heights', square: 'LF1VFTH34RJRD', street: '2307 N Florida Ave', city: 'Tampa, FL 33602',
      phone: '(813) 405-4105', text: '(833) 832-9185', email: 'Paula.Gonzalez@petglamspa.com', lat: 27.9664691, lng: -82.4592504, week, special },
    { id: 'largo', slug: 'largo', name: 'Largo', square: 'LX46Q5J9EW2MV', street: '11600 Seminole Blvd', city: 'Largo, FL 33778',
      phone: '(727) 201-4152', text: '(833) 876-6234', email: 'john.burns@petglamspa.com', lat: 27.8788434, lng: -82.7876312, week, special }
  ];

  // Same policy on both Square locations
  const policy = { deposit: 30, cancelHours: 24 }; // $30 per pet

  // Prices follow the weight list order for each pet.
  const weights = {
    dog: ['Up to 10 lbs', '11–30 lbs', '31–50 lbs', '51–75 lbs', '76–100 lbs', '101+ lbs'],
    cat: ['Up to 7 lbs', '8–12 lbs', '13+ lbs']
  };

  // Main grooming services. `features` = short card list, `includes` = full list from Square.
  const core = [
    { pet: 'dog', need: 'full', title: 'Full Groom', official: 'Pet Glam Signature Groom', prices: [75, 80, 90, 100, 115, 125], id: 'GRTGXS3ZQMEFBRZAZKHI6NVI', time: '1 hr 20 min',
      features: ['Bath, brush & blow dry', 'Nails & ear cleaning', 'Face, paw & sanitary trim', 'Full-body or breed-specific haircut'],
      includes: ['Bath, blow dry & brush out', 'Ear cleaning & anal gland expression', 'Nail trim', 'Sanitary, face & paw trim', 'Custom or breed-specific haircut', 'Pet-safe cologne & a bandana or bow'] },
    { pet: 'dog', need: 'mini', title: 'Mini Groom', official: 'The Glamour Package', prices: [60, 65, 70, 75, 85, 95], id: '32STX2OJYTTCZDQJANLOLOSC', time: '45 min+',
      features: ['Bath, brush & blow dry', 'Nails & ear cleaning', 'Face, paw & sanitary trim', 'No full-body haircut'],
      includes: ['Bath, blow dry & brush out', 'Ear cleaning & anal gland expression', 'Nail trim', 'Sanitary, face & paw trim', 'Pet-safe cologne & a bandana or bow'], excludes: 'Full-body haircut not included' },
    { pet: 'dog', need: 'bath', title: 'Glam Bath', official: 'Glam Bath', prices: [45, 50, 55, 60, 65, 75], id: 'TJSDOQVCEQZGFB57PBFR3WPE', time: '30 min+',
      features: ['Bath, blow dry & brush', 'Nails & ear cleaning', 'Fresh finishing touches', 'No haircut'],
      includes: ['Bath & blow dry', 'Ear cleaning & anal gland expression', 'Nail trim', 'Pet-safe cologne & a bandana or bow'], excludes: 'No haircut or trimming' },

    { pet: 'cat', need: 'full', title: 'Full Groom', official: 'Kitty Glam Signature Groom', prices: [125, 130, 140], id: 'Z22TKKXEBLU7XFQFS7AJFV4G', time: '1 hr 30 min',
      features: ['Cat-safe bath & blow dry', 'De-shedding treatment', 'Nails, ears & sanitary trim', 'Haircut: full, partial or lion cut'],
      includes: ['Haircut: full-body trim, partial trim or lion cut', 'De-shedding treatment', 'Cat-safe bath & blow dry', 'Full brush out, sanitary trim & mat removal', 'Nail trim & ear cleaning', 'A bandana or bow'] },
    { pet: 'cat', need: 'mini', title: 'Mini Groom', official: 'Kitty Glamour Package', prices: [95, 105, 115], id: 'M77BGE6MU5BFDDKYGU3XILNV', time: '1 hr',
      features: ['Cat-safe bath & blow dry', 'De-shedding treatment', 'Nails, ears & sanitary trim', 'No haircut'],
      includes: ['De-shedding treatment', 'Cat-safe bath & blow dry', 'Full brush out & sanitary trim', 'Nail trim & ear cleaning', 'A bandana or bow'], excludes: 'Haircut not included' },
    { pet: 'cat', need: 'bath', title: 'Glam Bath', official: 'Kitty Glam Bath', prices: [80, 90, 100], id: '47TIRKQFB3TOUNQHOGSNYYMH', time: '1 hr',
      features: ['Cat-safe bath & blow dry', 'Full brush out', 'Nails & ear cleaning', 'No haircut'],
      includes: ['Cat-safe bath & blow dry', 'Full brush out', 'Nail trim & ear cleaning', 'A bandana or bow'], excludes: 'No trimming' }
  ];

  const ADDON = 'Add-on to a grooming service';
  const WHILE = 'Add it while booking a groom';
  // id null = chosen as an option inside a grooming booking on Square
  const extra = (name, prices, id, category, note = '', dog_only = false) => ({ name, prices, id, category, note, dog_only });

  const extras = [
    // Spa extras (tab "care")
    extra('Glam Spa Bundle',               [30],  null, 'care', 'Blueberry facial, teeth brushing & paw balm · ' + WHILE),
    extra('Non-Anesthesia Teeth Cleaning', [150], '4UH7JV3IHZDHWILT6YMAV46J', 'care', '', true),
    extra('Dog Nail Trim',                 [15],  'HDKSHAYH6OKINYBUEDPGY22X', 'care', '', true),
    extra('Cat Nail Trim',                 [20],  'CGQSP3BLL4NFE3D3FAUZKBIZ', 'care'),
    extra('Nail Grind Finish',             [15],  'ZTJY2PQNJNCIROE2S7X5ZPNI', 'care'),
    extra('Red Light Therapy',             [20],  'LNMX5GUGVQT5N7QT7JZPYNET', 'care', 'Add-on to a grooming or bath service'),
    extra('De-Matting Coat Recovery',      [30], 'X2SCB7WBVTMJPHXPHYH7NV5F', 'care'),
    extra('Shed Control Treatment',        [20],  'RLZQLJHSSV6RGWH6AQOGT65O', 'care'),
    extra('Gland Relief',                  [15],  '7IWTMDES5DKPUP33XAGBXUCI', 'care'),
    extra('Flea & Tick Shampoo',           [25],  'SPZVMED7236S2RHO4C374ST4', 'care', ADDON),
    extra('Medicated Shampoo Therapy',     [15],  'UBZVIZYULD5LM2YFO7V4J4L2', 'care', ADDON),
    extra('Ear Detox',                     [10],  'DUR2ROBUZEQ4JX3TR2TOC5BV', 'care'),
    extra('Fresh Breath Boost',            [12],  '2TCIC6DGJD54XZBC3TJR7U4K', 'care'),
    extra('Paw Balm Treatment',            [15],  'ABLIUSVTTIRPT2WPAOTKF43A', 'care'),
    extra('Blueberry Facial',              [12],  'QKLWS7FDE75MM3RSPANGGJUC', 'care'),
    extra('Spa Head Massage',              [10],  null, 'care', WHILE),

    // Creative grooming (tab "creative", dogs only, prices by weight)
    extra('Signature Full Body Color',               [195, 230, 270, 310, 355, 395], '333AUCGRUB34SDB5LLH5Z376', 'creative', 'Includes full groom', true),
    extra('Specialty Full Body Multi-Color Designs', [275, 310, 350, 390, 430, 470], 'RXEQVHU7QMZDSCJXAC5OKGHH', 'creative', 'Includes full groom', true),
    extra('Color Pop Accents',                       [60, 80, 100, 120, 140, 160],   '7KFWS3UNID2XPE2YGRC42OO6', 'creative', ADDON, true),
    extra('Nail Painting',                           [15, 20, 25, 30, 35, 40],       'DACPJHYMNGSA6WIADOKZWXTA', 'creative', 'Deluxe nail art designs from $50', true)
  ];

  window.PET_GLAM_DATA = { square: SQUARE, salons, policy, weights, core, extras };
})();
