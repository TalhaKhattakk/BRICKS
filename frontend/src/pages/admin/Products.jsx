import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { PRODUCT_ICONS } from '../../utils/productIcons';
import usePagination from '../../hooks/usePagination';
import useNewEntry from '../../hooks/useNewEntry';
import Pagination from '../../components/Pagination';

const IMAGES = [
  { path: '/images/red_brick.webp', label: 'Red brick' },
  { path: '/images/clay_brick.webp', label: 'Clay brick' },
  { path: '/images/fire_brick.webp', label: 'Fire brick' },
];
const EMPTY = { productId: '', name: '', tag: '', price: '', iconName: 'Box', image: IMAGES[0].path, desc: '', specs: '' };

// Specs are edited as "Name: value" lines
const specsToText = (specs) => Object.entries(specs || {}).map(([name, value]) => `${name}: ${value}`).join('\n');
const textToSpecs = (text) => Object.fromEntries(text.split('\n').map((line) => line.split(/:(.*)/s).map((part) => part?.trim())).filter(([name, value]) => name && value));

const input = 'mt-1 w-full px-3 py-2 border rounded-lg text-sm font-normal normal-case text-brown-900 focus:ring-1 focus:ring-terracotta-500 outline-none';
const label = 'block text-xs font-bold text-gray-500 uppercase';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null); // null while the form is closed
  const paging = usePagination(products);

  const load = () => apiFetch('/products').then(setProducts).catch((error) => alert(error.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  useNewEntry(() => setForm(EMPTY));

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { _id, ...data } = form;
    try {
      await apiFetch(_id ? `/products/${_id}` : '/products', { method: _id ? 'PUT' : 'POST', body: JSON.stringify({ ...data, specs: textToSpecs(data.specs) }) });
      setForm(null);
      load();
    } catch (error) {
      alert(error.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      load();
    } catch (error) {
      alert(error.message);
    }
  };

  const edit = (product) => setForm({
    ...EMPTY, ...Object.fromEntries(['_id', 'productId', 'name', 'tag', 'price', 'iconName', 'image', 'desc'].filter((k) => product[k] !== undefined).map((k) => [k, product[k]])),
    specs: specsToText(product.specs),
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap gap-4 justify-between items-center border-b border-gray-100 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-brown-900 mb-1">Products</h2>
          <p className="text-gray-500 text-sm">The catalog customers see on the website and in the quote form.</p>
        </div>
        <button type="button" onClick={() => setForm(EMPTY)} className="flex items-center gap-2 bg-terracotta-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-terracotta-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/50 text-gray-500 font-bold tracking-wider text-[11px] uppercase border-b border-gray-50">
              <tr>
                <th className="px-6 py-4">Product</th><th className="px-6 py-4">Tag</th><th className="px-6 py-4">Price</th><th className="px-6 py-4">Description</th><th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paging.total === 0 && <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">{loading ? 'Loading products...' : 'No products found.'}</td></tr>}
              {paging.visible.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img src={product.image} alt="" className="w-12 h-12 shrink-0 rounded-lg object-cover bg-gray-100" />
                      <div><div className="font-bold text-brown-900">{product.name}</div><div className="text-xs text-gray-500">{product.productId}</div></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{product.tag || '-'}</td>
                  <td className="px-6 py-4 font-semibold text-brown-900">{product.price}</td>
                  <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{product.desc}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-3">
                      <button type="button" aria-label="Edit" onClick={() => edit(product)} className="text-blue-500 hover:text-blue-700"><Edit className="w-4 h-4" /></button>
                      <button type="button" aria-label="Delete" onClick={() => remove(product._id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination {...paging} />
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-brown-900">{form._id ? 'Edit Product' : 'Add Product'}</h3>
              <button type="button" aria-label="Close" onClick={() => setForm(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <label className={label}>Product ID<input required {...field('productId')} placeholder="P-004" className={input} /></label>
              <label className={label}>Name<input required {...field('name')} placeholder="Paving Bricks" className={input} /></label>
              <label className={label}>Price<input required {...field('price')} placeholder="Rs. 20 / unit" className={input} /></label>
              <label className={label}>Tag<input {...field('tag')} placeholder="STANDARD" className={input} /></label>
              <label className={label}>Picture
                <select {...field('image')} className={input}>
                  {IMAGES.map((image) => <option key={image.path} value={image.path}>{image.label}</option>)}
                  {!IMAGES.some((image) => image.path === form.image) && <option value={form.image}>Current picture</option>}
                </select>
              </label>
              <label className={label}>Icon
                <select {...field('iconName')} className={input}>{Object.keys(PRODUCT_ICONS).map((name) => <option key={name}>{name}</option>)}</select>
              </label>
              <label className={`${label} col-span-2`}>Description<textarea required rows="2" {...field('desc')} className={input} /></label>
              <label className={`${label} col-span-2`}>Specs, one per line<textarea rows="4" {...field('specs')} placeholder={'Weight: 2.1 kg\nCompressive Strength: 45 N/mm²'} className={input} /></label>
              <button type="submit" className="col-span-2 bg-terracotta-600 text-white font-bold py-3 rounded-lg hover:bg-terracotta-700">{form._id ? 'Update Product' : 'Save Product'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
