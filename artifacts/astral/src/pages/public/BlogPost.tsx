import { motion } from "framer-motion";
import { Link, useParams } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useGetBlogPost, useListBlogPosts } from "@/lib/api-hooks";
import { 
  ArrowLeft, Calendar, Tag, Share2, Heart, MessageCircle, 
  ChevronRight, ArrowRight, User, Clock, BookOpen
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlogPost() {
  const params = useParams();
  const id = params.id || "";
  
  const { data: post, isLoading, isError } = useGetBlogPost(id);
  const { data: listData } = useListBlogPosts();
  
  const relatedPosts = listData?.posts
    ?.filter(p => p.id !== id && p.isPublished)
    ?.slice(0, 3) || [];

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="pt-48 pb-20 max-w-3xl mx-auto px-4">
          <Skeleton className="h-4 w-24 mb-8" />
          <Skeleton className="h-16 w-full mb-6" />
          <Skeleton className="h-16 w-3/4 mb-12" />
          <Skeleton className="h-64 w-full rounded-[2.5rem] mb-12" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center p-4">
           <div className="text-center">
              <h1 className="text-4xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Post Not Found</h1>
              <p className="text-slate-500 mb-8 font-medium">The article you are looking for doesn't exist or has been removed.</p>
              <Link href="/blog">
                 <button className="rounded-full px-10 py-4 font-black uppercase tracking-widest bg-primary text-white shadow-xl shadow-primary/20 hover:scale-105 transition-all">Back to Blog</button>
              </Link>
           </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Modern Article Header - Professional minimalist approach */}
      <section className="pt-32 pb-12 md:pt-48 md:pb-24 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <Link href="/blog" className="inline-flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-12 hover:text-primary transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Insights
            </Link>
            
            <div className="flex items-center gap-4 mb-8">
              <span className="px-4 py-1.5 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest">
                {post.category}
              </span>
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <span>{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span className="w-1 h-1 rounded-full bg-slate-200" />
                <div className="flex items-center gap-1">
                   <Clock className="w-3 h-3" />
                   <span>5 min read</span>
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 mb-12 leading-[0.95]">
              {post.title}
            </h1>
            
            <div className="flex items-center justify-between py-10 border-y border-slate-100">
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary shadow-lg shadow-primary/20 flex items-center justify-center text-white">
                     <User className="w-7 h-7" />
                  </div>
                  <div>
                     <p className="text-xs font-black text-slate-900 uppercase tracking-widest">ASTRAL Editorial</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Technology Specialist</p>
                  </div>
               </div>
               
               <div className="flex items-center gap-3">
                  <button className="h-12 w-12 rounded-full border border-slate-100 flex items-center justify-center hover:bg-red-50 hover:border-red-100 hover:text-red-500 transition-all text-slate-400">
                     <Heart className="w-5 h-5" />
                  </button>
                  <button className="h-12 w-12 rounded-full border border-slate-100 flex items-center justify-center hover:bg-slate-50 hover:border-slate-200 hover:text-slate-900 transition-all text-slate-400">
                     <Share2 className="w-5 h-5" />
                  </button>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Article Content - Typography & Layout focus */}
      <section className="pb-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            {post.imageUrl && (
              <div className="aspect-[21/10] rounded-[3rem] overflow-hidden mb-20 shadow-2xl shadow-slate-100 border border-slate-50">
                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            
            <div className="max-w-3xl mx-auto">
               <div className="prose prose-slate prose-xl max-w-none 
                 prose-headings:text-slate-900 prose-headings:font-black prose-headings:tracking-tighter
                 prose-p:text-slate-600 prose-p:leading-[1.8] prose-p:text-lg md:prose-p:text-xl
                 prose-strong:text-slate-900 prose-strong:font-black
                 prose-blockquote:border-l-primary prose-blockquote:bg-slate-50 prose-blockquote:py-4 prose-blockquote:rounded-r-2xl prose-blockquote:font-medium prose-blockquote:italic
                 prose-img:rounded-[2rem] prose-img:shadow-xl">
                 <div className="whitespace-pre-wrap">
                    {post.content}
                 </div>
               </div>
               
               {/* Tag Cloud */}
               <div className="mt-20 pt-12 border-t border-slate-100 flex flex-wrap gap-2 items-center">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mr-4">Tagged:</span>
                  {['Technical Guide', 'Innovation', 'Future Tech', 'Astral Tips'].map(tag => (
                     <span key={tag} className="px-5 py-2 bg-slate-50 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer border border-transparent hover:border-primary/20">
                        {tag}
                     </span>
                  ))}
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Related Posts - Minimalist grid */}
      {relatedPosts.length > 0 && (
        <section className="py-24 bg-slate-50/50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-16 px-2">
               <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-2">Continue Reading</h2>
                  <p className="text-slate-500 font-medium">Selected insights from our technical vault.</p>
               </div>
               <Link href="/blog">
                  <button className="group flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900">
                    Explore All <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                  </button>
               </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {relatedPosts.map((rPost, i) => (
                <Link key={rPost.id} href={`/blog/${rPost.id}`}>
                   <motion.article
                     initial="hidden"
                     whileInView="visible"
                     viewport={{ once: true }}
                     variants={{
                       hidden: { opacity: 0, y: 20 },
                       visible: { opacity: 1, y: 0, transition: { delay: i * 0.1 } }
                     }}
                     className="group cursor-pointer flex flex-col h-full"
                   >
                     <div className="aspect-[16/10] rounded-[2rem] overflow-hidden bg-slate-100 mb-6 shadow-xl shadow-slate-200/50 group-hover:shadow-primary/20 transition-all duration-500">
                        {rPost.imageUrl ? (
                           <img src={rPost.imageUrl} alt={rPost.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center bg-slate-50">
                              <BookOpen className="w-10 h-10 text-slate-200" />
                           </div>
                        )}
                     </div>
                     <div className="px-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-3 block">{rPost.category}</span>
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors leading-tight line-clamp-2">
                           {rPost.title}
                        </h3>
                     </div>
                   </motion.article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter CTA - Modern clean design */}
      <section className="py-32 relative overflow-hidden bg-white">
         <div className="max-w-4xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-100 text-slate-600 mb-10">
               <MessageCircle className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Join the circle</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-8 tracking-tighter leading-[0.9]">
               Insights to <br />
               <span className="text-slate-300 italic">your inbox.</span>
            </h2>
            <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto font-medium">
               Join our community of 10k+ readers. We send the best of Astral technology directly to you every week.
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto" onSubmit={(e) => e.preventDefault()}>
               <input 
                  type="email" 
                  placeholder="name@email.com" 
                  className="flex-grow h-16 rounded-[2rem] px-8 bg-slate-50 border border-slate-100 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-lg font-medium"
               />
               <button className="h-16 rounded-[2rem] px-10 font-black uppercase tracking-widest bg-slate-900 text-white shadow-2xl shadow-slate-200 hover:bg-primary transition-all active:scale-95">
                  Subscribe
               </button>
            </form>
         </div>
      </section>

      <Footer />
    </div>
  );
}

