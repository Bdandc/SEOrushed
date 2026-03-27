import React, { useEffect, useState } from 'react';
import { Plus, Globe, Key, TrendingUp, ArrowRight, Clock } from 'lucide-react';
import { Card, Button, Badge, Input, useToast } from './UI';
import { Project } from '../types';
import { motion } from 'motion/react';

export function Dashboard({ onNavigate, onSearch }: { onNavigate: (tab: string) => void, onSearch?: (query: string) => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', domain: '' });
  const { addToast } = useToast();

  const fetchProjects = () => {
    setLoading(true);
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        setProjects(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name || !newProject.domain) return;

    try {
      await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });

      setNewProject({ name: '', domain: '' });
      setShowModal(false);
      fetchProjects();
      addToast('Project created successfully!', 'success');
    } catch (error) {
      addToast('Failed to create project', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back!</h1>
          <p className="text-slate-500">Here's what's happening with your SEO projects.</p>
        </div>
        <Button className="gap-2" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          Create Project
        </Button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800">New Project</h3>
              <p className="text-sm text-slate-500">Add a domain to start tracking its performance.</p>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                <Input 
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  placeholder="My Awesome Site" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Domain</label>
                <Input 
                  value={newProject.domain}
                  onChange={(e) => setNewProject({ ...newProject, domain: e.target.value })}
                  placeholder="example.com" 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="secondary" className="flex-1" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1" type="submit">Create</Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 hover:border-brand-300 transition-all cursor-pointer group" onClick={() => onNavigate('domain')}>
          <div className="w-12 h-12 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Globe size={24} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">Domain Overview</h3>
          <p className="text-sm text-slate-500 mt-1">Analyze any website's traffic and keywords.</p>
          <div className="mt-4 flex items-center text-brand-600 text-sm font-bold gap-1 group-hover:gap-2 transition-all">
            Start analyzing <ArrowRight size={16} />
          </div>
        </Card>

        <Card className="p-6 hover:border-brand-300 transition-all cursor-pointer group" onClick={() => onNavigate('keyword')}>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Key size={24} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">Keyword Research</h3>
          <p className="text-sm text-slate-500 mt-1">Find high-volume, low-competition keywords.</p>
          <div className="mt-4 flex items-center text-emerald-600 text-sm font-bold gap-1 group-hover:gap-2 transition-all">
            Find keywords <ArrowRight size={16} />
          </div>
        </Card>

        <Card className="p-6 hover:border-brand-300 transition-all cursor-pointer group" onClick={() => onNavigate('audit')}>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <TrendingUp size={24} />
          </div>
          <h3 className="font-bold text-lg text-slate-800">Site Audit</h3>
          <p className="text-sm text-slate-500 mt-1">Identify technical SEO issues on your site.</p>
          <div className="mt-4 flex items-center text-indigo-600 text-sm font-bold gap-1 group-hover:gap-2 transition-all">
            Run audit <ArrowRight size={16} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Projects */}
        <Card className="lg:col-span-2">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Recent Projects</h3>
            <Button variant="ghost" className="text-xs" onClick={() => addToast('Project list view coming soon!', 'info')}>View all</Button>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? (
              <div className="p-12 text-center text-slate-400">Loading projects...</div>
            ) : projects.length > 0 ? (
              projects.map((project) => (
                <div key={project.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                      <Globe size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{project.name}</h4>
                      <p className="text-sm text-slate-500">{project.domain}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Last Crawl</p>
                      <p className="text-sm text-slate-700 font-medium">2 days ago</p>
                    </div>
                    <Button 
                      variant="secondary" 
                      className="h-9 px-4 text-xs"
                      onClick={() => onSearch?.(project.domain)}
                    >
                      Open
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto">
                  <Plus size={32} />
                </div>
                <div>
                  <p className="text-slate-800 font-bold">No projects yet</p>
                  <p className="text-slate-500 text-sm">Create your first project to start tracking rankings.</p>
                </div>
                <Button variant="secondary" className="mx-auto" onClick={() => setShowModal(true)}>Add Project</Button>
              </div>
            )}
          </div>
        </Card>

        {/* Market Trends */}
        <Card className="p-6">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-600" />
            Market Trends
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-medium text-slate-700">SEO Traffic</span>
              </div>
              <span className="text-sm font-bold text-emerald-600">+14.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="text-sm font-medium text-slate-700">Paid Search</span>
              </div>
              <span className="text-sm font-bold text-brand-600">+5.8%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-sm font-medium text-slate-700">Social Media</span>
              </div>
              <span className="text-sm font-bold text-amber-600">-2.1%</span>
            </div>
          </div>

          <div className="mt-8 p-4 bg-brand-50 rounded-xl border border-brand-100">
            <div className="flex items-center gap-2 text-brand-700 font-bold text-sm mb-1">
              <Clock size={16} />
              Pro Tip
            </div>
            <p className="text-xs text-brand-600 leading-relaxed">
              Domain authority for your tracked projects has increased by an average of 3 points this month. Keep building quality backlinks!
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
