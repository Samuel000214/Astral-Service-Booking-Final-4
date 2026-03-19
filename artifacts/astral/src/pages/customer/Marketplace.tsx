import { useListProducts } from "@/lib/api-hooks";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, ShoppingCart } from "lucide-react";

export default function Marketplace() {
  const { data, isLoading } = useListProducts({ query: { enabled: true } });
  const { addItem, items } = useCart();
  const { toast } = useToast();

  const products = data?.products || [];

  const handleAdd = (product: any) => {
    addItem(product);
    toast({ title: "Added to cart", description: `${product.title} has been added.` });
  };

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Digital & Physical Shop</h2>
          <p className="text-slate-500 font-medium">Premium parts, software, and expert-vetted accessories.</p>
        </div>
        
        {/* Mobile Mini Cart Trigger */}
        <button className="md:hidden flex items-center gap-3 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all">
          <ShoppingCart className="w-4 h-4" />
          Cart ({items.length})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {products.map((product) => (
          <div key={product.id} className="group relative bg-white rounded-[2rem] border border-border/40 shadow-xl shadow-slate-200/40 hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 flex flex-col overflow-hidden">
            <div className="aspect-square bg-slate-50 relative p-8 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-slate-200/20" />
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.title} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-700" />
              ) : (
                <div className="w-24 h-24 bg-slate-200 rounded-full opacity-30 blur-2xl animate-pulse"></div>
              )}
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md text-[9px] font-black uppercase tracking-widest text-slate-900 shadow-sm border border-white/50">
                {product.type}
              </div>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="text-[10px] text-primary font-black uppercase tracking-widest mb-2">{product.category}</div>
              <h3 className="font-black text-slate-900 text-lg tracking-tight mb-4 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{product.title}</h3>
              
              <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50">
                <div className="flex flex-col">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Price</span>
                   <span className="font-black text-xl text-slate-900">₱{product.price}</span>
                </div>
                <button 
                  onClick={() => handleAdd(product)}
                  className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-primary transition-all duration-300 shadow-lg shadow-slate-200 group-hover:shadow-primary/20 active:scale-90"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {products.length === 0 && (
          <div className="col-span-full py-32 text-center border-2 border-dashed border-border/40 rounded-[3rem] bg-slate-50/50">
            <ShoppingCart className="w-16 h-16 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No products available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
