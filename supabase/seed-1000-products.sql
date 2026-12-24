-- Ecomart: delete all products, add 1000 new, HQ images w=1200 q=80 verified 2026-12-24 (64 unique sources, 3 gallery crops each)
begin;
insert into public.categories(name,slug,sort_order) values
('Electronics','electronics',1),('Fashion','fashion',2),('Home & Living','home-living',3),
('Beauty & Personal Care','beauty-personal-care',4),('Sports & Fitness','sports-fitness',5),
('Books & Stationery','books-stationery',6),('Toys & Games','toys-games',7),('Grocery','grocery',8)
on conflict(slug) do nothing;

delete from public.products;

with vendors as (
 select id,row_number() over(order by created_at)-1 rn,count(*) over() cnt from public.vendor_profiles
), cats as (
 select id,slug,row_number() over(order by sort_order)-1 rn from public.categories where slug in
 ('electronics','fashion','home-living','beauty-personal-care','sports-fitness','books-stationery','toys-games','grocery')
), base(name,cat,price,img) as (values
('Wireless Earbuds Bluetooth 5.3','electronics',2999,'photo-1590658268037-6bf12165a8df'),
('Smart Watch Fitness Tracker','electronics',3499,'photo-1579586337278-3befd40fd17a'),
('Noise Cancelling Headphones','electronics',4999,'photo-1505740420928-5e560c06d30e'),
('Fast Charging Power Bank 20000mAh','electronics',1899,'photo-1609091839311-d5365f9ff1c5'),
('Mechanical Gaming Keyboard','electronics',3299,'photo-1618384887929-16ec33fab9ef'),
('Wireless Mouse','electronics',1199,'photo-1527864550417-7fd91fc51a46'),
('Bluetooth Speaker','electronics',2299,'photo-1608043152269-423dbba4e7e1'),
('USB-C Fast Charger 65W','electronics',1499,'photo-1583863788434-e58a36330cf0'),
('Men Cotton Panjabi','fashion',1899,'photo-1596755094514-f87e34085b2c'),
('Women Summer Kurti','fashion',1499,'photo-1595777457583-95e059d581b8'),
('Men Casual Sneakers','fashion',2399,'photo-1542291026-7eec264c27ff'),
('Travel Backpack Waterproof','fashion',1799,'photo-1553062407-98eeb64c6a62'),
('Men Polo T-Shirt','fashion',899,'photo-1586363104862-3a5e2ab60d99'),
('Women Handbag','fashion',2199,'photo-1584917865442-de89df76afd3'),
('Sunglasses UV400','fashion',799,'photo-1572635196237-14b3f281503f'),
('Analog Wrist Watch','fashion',2599,'photo-1524592094714-0f0654e20314'),
('Air Fryer Multifunction','home-living',7799,'photo-1626074353765-517a681e40be'),
('Non-Stick Cookware Set','home-living',3899,'photo-1556911220-bff31c812dba'),
('LED Desk Lamp','home-living',1299,'photo-1507473885765-e6ed057f782c'),
('Cotton Bed Sheet Set','home-living',1999,'photo-1522771739844-6a9f6d5f14af'),
('Electric Kettle 1.8L','home-living',1699,'photo-1594213114663-d94db9b17125'),
('Storage Organizer Box','home-living',699,'photo-1595428774223-ef52624120d2'),
('Ceramic Dinner Set','home-living',4499,'photo-1603199506016-b9a594b593c0'),
('Aroma Diffuser','home-living',1599,'photo-1608571423902-eed4a5ad8108'),
('Vitamin C Face Serum','beauty-personal-care',899,'photo-1620916566398-39f1143ab7be'),
('Herbal Hair Oil','beauty-personal-care',549,'photo-1526947425960-945c6e72858f'),
('Matte Lipstick Set','beauty-personal-care',749,'photo-1586495777744-4413f21062fa'),
('Sunscreen SPF 50','beauty-personal-care',999,'photo-1556228720-195a672e8a03'),
('Electric Trimmer','beauty-personal-care',1799,'photo-1621607512214-68297480165e'),
('Natural Face Wash','beauty-personal-care',449,'photo-1556228578-8c89e6adf883'),
('Perfume Long Lasting','beauty-personal-care',1499,'photo-1541643600914-78b084683601'),
('Makeup Brush Set','beauty-personal-care',899,'photo-1596462502278-27bfdc403348'),
('Adjustable Dumbbell Set','sports-fitness',3499,'photo-1571019613454-1cb2f99b2d8b'),
('Yoga Mat Premium','sports-fitness',1199,'photo-1601925260368-ae2f83cf8b7f'),
('Cricket Bat Kashmir Willow','sports-fitness',2899,'photo-1624526267942-ab0ff8a3e972'),
('Football Size 5','sports-fitness',1299,'photo-1614632537423-1e6c2e7e0aab'),
('Resistance Bands Set','sports-fitness',799,'photo-1598289431512-b97b0917affc'),
('Gym Gloves','sports-fitness',599,'photo-1584735935682-2f2b69dff9d2'),
('Water Bottle 1L','sports-fitness',499,'photo-1602143407151-7111542de6e8'),
('Badminton Racket','sports-fitness',1599,'photo-1626224583764-f87db24ac4ea'),
('Notebook Premium A5','books-stationery',299,'photo-1531346878377-a5be20888e57'),
('Gel Pen Pack 12','books-stationery',249,'photo-1585336261022-680e295ce3fe'),
('School Bag Kids','books-stationery',1399,'photo-1566576912321-d58ddd7a6088'),
('Desk Organizer','books-stationery',799,'photo-1517971129774-8a2b38fa128e'),
('Watercolor Set 24','books-stationery',649,'photo-1513364776144-60967b0f800f'),
('Scientific Calculator','books-stationery',1199,'photo-1585515320310-259814833e62'),
('Story Book Collection','books-stationery',899,'photo-1544716278-ca5e3f4abd8c'),
('Sticky Notes Pack','books-stationery',199,'photo-1586075010923-2dd4570fb338'),
('Plush Teddy Bear','toys-games',999,'photo-1559454403-b8fb88521f11'),
('Building Blocks Set','toys-games',1499,'photo-1587654780291-39c9404d746b'),
('Remote Control Car','toys-games',1999,'photo-1594787318286-3d835c1d207f'),
('Puzzle 1000 Pieces','toys-games',799,'photo-1606092195730-5d7b9af1efc5'),
('Chess Board Wooden','toys-games',1299,'photo-1529699211952-734e80c4d42b'),
('Kids Drawing Tablet','toys-games',899,'photo-1566140967404-b8b3932483f5'),
('Action Figure','toys-games',1199,'photo-1558060370-d644479cb6f7'),
('Board Game Family','toys-games',1099,'photo-1610890716171-6b1bb98ffd09'),
('Organic Honey 500g','grocery',649,'photo-1587049352846-4a222e784d38'),
('Premium Basmati Rice 5kg','grocery',899,'photo-1586201375761-83865001e31c'),
('Extra Virgin Olive Oil','grocery',1199,'photo-1474979266404-7eaacbcd87c5'),
('Roasted Cashew 250g','grocery',749,'photo-1508061253366-f7da158b6d46'),
('Green Tea 100 Bags','grocery',549,'photo-1564890369478-c89ca6d9cde9'),
('Dates Premium 1kg','grocery',999,'photo-1590301157890-4810ed352733'),
('Spice Combo Pack','grocery',699,'photo-1596040033229-a9821ebd058d'),
('Dark Chocolate Bar','grocery',349,'photo-1511381939415-e44015466834')
), numbered as (select *,row_number() over()-1 rn from base),
gen as (
 select i,b.*,v.id vendor_id,c.id category_id,
  (array['Classic','Premium','Pro','Plus','Deluxe','Essential','Ultra','Smart','Elite','Value'])[1+(i/64)%10] variant
 from generate_series(1,1000) i
 join numbered b on b.rn=(i-1)%64
 join vendors v on v.rn=(i-1)%v.cnt
 join cats c on c.slug=b.cat
), inserted as (
 insert into public.products(vendor_id,category_id,title,slug,description,short_description,price,sale_price,sku,unit,stock,status,tags,highlights,rating,review_count,units_sold,price_currency,is_demo)
 select vendor_id,category_id,name||' '||variant||' '||i,
  'product-'||i||'-'||regexp_replace(lower(name),'[^a-z0-9]+','-','g'),
  name||' - quality checked, cash on delivery available across Bangladesh. Easy return policy.',
  name||' with fast delivery in Bangladesh.',
  round(price*(1+((i%10)*0.03))), round(price*0.85*(1+((i%10)*0.03))),
  'ECM-'||lpad(i::text,4,'0'),'piece',20+(i%180),'active',
  array[cat,'bangladesh','cod'],array['Cash on Delivery','Fast Delivery','Quality Checked'],
  round((3.8+(i%12)*0.1)::numeric,2),10+(i%490),i%900,'BDT',false
 from gen returning id,slug
)
insert into public.product_images(product_id,url,sort_order,is_primary)
select ins.id,'https://images.unsplash.com/'||g.img||'?auto=format&fit=crop&w=1200&q=80'||crop.suffix,crop.ord,crop.ord=0
from inserted ins join gen g on ins.slug='product-'||g.i||'-'||regexp_replace(lower(g.name),'[^a-z0-9]+','-','g')
cross join (values(0,''),(1,'&crop=entropy'),(2,'&crop=top')) crop(ord,suffix);

select count(*) as product_count from public.products where status='active';
commit;
