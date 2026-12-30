-- Ecomart: add ANOTHER 1000 products (all types), no deletion. 2026-12-31
begin;
with vendors as (
 select id,row_number() over(order by created_at)-1 rn,count(*) over() cnt from public.vendor_profiles
), cats as (
 select id,slug from public.categories where slug in
 ('electronics','fashion','home-living','beauty-personal-care','sports-fitness','books-stationery','toys-games','grocery')
), base(name,cat,price,img) as (values
('Smartphone 5G 256GB','electronics',32999,'photo-1511707171634-5f897ff02aa9'),
('Laptop Core i5 16GB RAM','electronics',68999,'photo-1496181133206-80ce9b88a853'),
('Tablet 11 Inch WiFi','electronics',24999,'photo-1544244015-0df4b3ffc6b0'),
('4K Action Camera','electronics',8999,'photo-1526170375885-4d8ecf77b99f'),
('Drone Camera Foldable','electronics',15999,'photo-1473968512647-3e447244af8f'),
('Gaming Mouse RGB','electronics',1799,'photo-1527864550417-7fd91fc51a46'),
('Portable SSD 1TB','electronics',9499,'photo-1597872200969-2b65d56bd16b'),
('WiFi Router Dual Band','electronics',3499,'photo-1544197150-b99a580bb7a8'),
('Smart LED TV 43 Inch','electronics',38999,'photo-1593359677879-a4bb92f829d1'),
('Electric Toothbrush Sonic','electronics',2499,'photo-1559671218-6a2a0e0c2d1a'),
('Men Denim Jacket','fashion',2499,'photo-1551028719-00167b16eac5'),
('Women Silk Saree','fashion',3999,'photo-1610030469983-98e550d6193c'),
('Men Formal Shirt','fashion',1399,'photo-1596755094514-f87e34085b2c'),
('Women Summer Dress','fashion',1999,'photo-1595777457583-95e059d581b8'),
('Running Shoes Lightweight','fashion',2799,'photo-1542291026-7eec264c27ff'),
('Leather Wallet Men','fashion',999,'photo-1627123424574-724758594e93'),
('Kids Winter Hoodie','fashion',1199,'photo-1503919545889-aef636e10ad4'),
('Men Cargo Pant','fashion',1599,'photo-1542272604-787c3835535d'),
('Women Tote Bag','fashion',1799,'photo-1584917865442-de89df76afd3'),
('Sports Cap Adjustable','fashion',499,'photo-1588850561407-ed78c282e89b'),
('Refrigerator Double Door','home-living',54999,'photo-1571175443880-49e1d25b2bc5'),
('Washing Machine 8kg','home-living',42999,'photo-1626806787461-102c1bfaaea1'),
('Microwave Oven 23L','home-living',12999,'photo-1574269909862-7e1d70bb8078'),
('Blender Grinder 3in1','home-living',4499,'photo-1570222094114-d054a817e56b'),
('Sofa Set 3 Seater','home-living',45999,'photo-1555041469-a586c61ea9bc'),
('Dining Table Wooden','home-living',28999,'photo-1577140917170-285929fb55b7'),
('Wall Clock Modern','home-living',899,'photo-1563861826100-9cb868fdbe1c'),
('Curtain Blackout Pair','home-living',1499,'photo-1519710164239-da123dc03ef4'),
('Vacuum Cleaner Cyclonic','home-living',8999,'photo-1558317374-067fb5f30001'),
('Ceiling Fan BLDC','home-living',5499,'photo-1565151443833-29bf2ba5dd8d'),
('Hair Dryer Ionic','beauty-personal-care',2299,'photo-1522338242992-e1a54906a8da'),
('Beard Trimmer Kit','beauty-personal-care',1599,'photo-1621607512214-68297480165e'),
('Moisturizing Cream','beauty-personal-care',699,'photo-1556228720-195a672e8a03'),
('Shampoo Anti Dandruff','beauty-personal-care',549,'photo-1526947425960-945c6e72858f'),
('Body Lotion Shea Butter','beauty-personal-care',649,'photo-1571781926291-c477ebfd024b'),
('Nail Polish Set 12 Colors','beauty-personal-care',599,'photo-1604654894610-df63bc536371'),
('Face Mask Sheet Pack','beauty-personal-care',449,'photo-1596755389378-c31d21fd1273'),
('Electric Shaver Waterproof','beauty-personal-care',2999,'photo-1622287162716-f311baa1a2b8'),
('Hair Straightener Ceramic','beauty-personal-care',2799,'photo-1522337660859-02fbefca4702'),
('Deodorant Body Spray','beauty-personal-care',399,'photo-1541643600914-78b084683601'),
('Treadmill Motorized','sports-fitness',64999,'photo-1538805060514-97d9cc17730c'),
('Exercise Bike Magnetic','sports-fitness',18999,'photo-1591291621164-2c6367723315'),
('Cricket Gloves Pair','sports-fitness',899,'photo-1624526267942-ab0ff8a3e972'),
('Badminton Shuttlecock Pack','sports-fitness',549,'photo-1626224583764-f87db24ac4ea'),
('Swimming Goggles Anti Fog','sports-fitness',699,'photo-1530549387789-4c1017266635'),
('Hiking Backpack 40L','sports-fitness',2499,'photo-1553062407-98eeb64c6a62'),
('Skipping Rope Digital','sports-fitness',449,'photo-1434682881908-b43d0467b798'),
('Pull Up Bar Doorway','sports-fitness',1299,'photo-1598971639058-fab3c3109a22'),
('Table Tennis Set','sports-fitness',1799,'photo-1534158914592-062992fbe900'),
('Fishing Rod Carbon','sports-fitness',2299,'photo-1516683037151-9a17603a8cee'),
('English Grammar Book','books-stationery',599,'photo-1544716278-ca5e3f4abd8c'),
('Drawing Sketch Book A4','books-stationery',349,'photo-1513364776144-60967b0f800f'),
('Fountain Pen Premium','books-stationery',899,'photo-1585336261022-680e295ce3fe'),
('Geometry Box Set','books-stationery',299,'photo-1452860606245-08befc0ff44b'),
('Office File Folder Pack','books-stationery',449,'photo-1517971129774-8a2b38fa128e'),
('Whiteboard Marker Set','books-stationery',249,'photo-1586075010923-2dd4570fb338'),
('Novel Bestseller Collection','books-stationery',799,'photo-1541963463532-d68292c34b19'),
('Diary Planner 2027','books-stationery',549,'photo-1531346878377-a5be20888e57'),
('Color Pencil 48 Shades','books-stationery',699,'photo-1513364776144-60967b0f800f'),
('Laptop Bag Office','books-stationery',1599,'photo-1553062407-98eeb64c6a62'),
('Baby Stroller Foldable','toys-games',8999,'photo-1591088398332-8a7791972843'),
('Kids Bicycle 16 Inch','toys-games',7499,'photo-1485965120184-e220f721d03e'),
('Doll House Play Set','toys-games',2499,'photo-1566576912321-d58ddd7a6088'),
('RC Helicopter','toys-games',2999,'photo-1508444845599-5c89863b1c44'),
('Educational Puzzle Kids','toys-games',599,'photo-1606092195730-5d7b9af1efc5'),
('Water Gun Toy','toys-games',499,'photo-1558060370-d644479cb6f7'),
('Toy Kitchen Set','toys-games',1999,'photo-1566140967404-b8b3932483f5'),
('Carrom Board Full Size','toys-games',2799,'photo-1610890716171-6b1bb98ffd09'),
('Rubik Cube Speed','toys-games',399,'photo-1591991564021-0662a456c4c2'),
('Soft Toy Elephant','toys-games',799,'photo-1559454403-b8fb88521f11'),
('Miniket Rice 10kg','grocery',1299,'photo-1586201375761-83865001e31c'),
('Mustard Oil 1L','grocery',349,'photo-1474979266404-7eaacbcd87c5'),
('Almonds Premium 500g','grocery',999,'photo-1508061253366-f7da158b6d46'),
('Coffee Beans 500g','grocery',899,'photo-1559056199-641a0ac8b55e'),
('Black Tea 500g','grocery',449,'photo-1564890369478-c89ca6d9cde9'),
('Turmeric Powder 500g','grocery',299,'photo-1596040033229-a9821ebd058d'),
('Peanut Butter 510g','grocery',649,'photo-1590301157890-4810ed352733'),
('Oats Breakfast 1kg','grocery',549,'photo-1517673132405-a56a62b18caf'),
('Milk Powder 1kg','grocery',899,'photo-1550583724-b2692b85b150'),
('Frozen Chicken 1kg','grocery',449,'photo-1587593810167-a84920ea0781')
), numbered as (select *,row_number() over()-1 rn from base),
gen as (
 select i,b.*,v.id vendor_id,c.id category_id,
  (array['Classic','Premium','Pro','Plus','Deluxe','Essential','Ultra','Smart','Elite','Value','Neo','Prime'])[1+(i/80)%12] variant
 from generate_series(1,1000) i
 join numbered b on b.rn=(i-1)%80
 join vendors v on v.rn=(i-1)%v.cnt
 join cats c on c.slug=b.cat
), inserted as (
 insert into public.products(vendor_id,category_id,title,slug,description,short_description,price,sale_price,sku,unit,stock,status,tags,highlights,rating,review_count,units_sold,price_currency,is_demo)
 select vendor_id,category_id,name||' '||variant||' '||i,
  'product2-'||i||'-'||regexp_replace(lower(name),'[^a-z0-9]+','-','g'),
  name||' - quality checked, cash on delivery available across Bangladesh. Easy return policy.',
  name||' with fast delivery in Bangladesh.',
  round(price*(1+((i%10)*0.03))), round(price*0.85*(1+((i%10)*0.03))),
  'ECM2-'||lpad(i::text,4,'0'),'piece',20+(i%180),'active',
  array[cat,'bangladesh','cod'],array['Cash on Delivery','Fast Delivery','Quality Checked'],
  round((3.8+(i%12)*0.1)::numeric,2),10+(i%490),i%900,'BDT',false
 from gen returning id,slug
)
insert into public.product_images(product_id,url,sort_order,is_primary)
select ins.id,'https://images.unsplash.com/'||g.img||'?auto=format&fit=crop&w=1200&q=80'||crop.suffix,crop.ord,crop.ord=0
from inserted ins join gen g on ins.slug='product2-'||g.i||'-'||regexp_replace(lower(g.name),'[^a-z0-9]+','-','g')
cross join (values(0,''),(1,'&crop=entropy'),(2,'&crop=top')) crop(ord,suffix);

select count(*) as product_count from public.products where status='active';
commit;
