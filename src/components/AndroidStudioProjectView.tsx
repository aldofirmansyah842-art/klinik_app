import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen } from 'lucide-react';
import { ANDROID_STUDIO_VERSIONS, getStudioVersionSpec } from '../data/androidStudioVersions';
import { AndroidProjectConfig, AndroidStudioId, AndroidUiFramework } from '../types/clinic';
import { generateAndroidStudioProject } from '../utils/androidProjectGenerator';

interface AndroidStudioProjectViewProps {
  config: AndroidProjectConfig;
  onUpdateConfig: (updates: Partial<AndroidProjectConfig>) => void;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export function AndroidStudioProjectView({
  config,
  onUpdateConfig,
  onDownloadZip,
  isDownloading,
}: AndroidStudioProjectViewProps) {
  const spec = getStudioVersionSpec(config.studioId);
  const files = useMemo(() => generateAndroidStudioProject(config), [config]);
  const [selectedFilePath, setSelectedFilePath] = useState<string>(files[0]?.path ?? '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!files.some((f) => f.path === selectedFilePath)) {
      setSelectedFilePath(files[0]?.path ?? '');
    }
  }, [files, selectedFilePath]);

  const activeFile = files.find((f) => f.path === selectedFilePath) ?? files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header Panel */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700 mb-1">
              Generator Source Code Siap Buka
            </p>
            <h1 className="text-2xl font-bold text-slate-900 font-display">
              Project Android Studio Laboratorium
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Sesuaikan versi Android Studio dan jenis tampilan (Jetpack Compose atau XML) sesuai silabus laboratorium, lalu unduh sebagai ZIP untuk dibuka via File → Open.
            </p>
          </div>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{isDownloading ? 'Membuat ZIP...' : `Unduh ZIP (${spec.codename})`}</span>
          </button>
        </div>

        {/* Version + Framework + Identity Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-slate-100">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Versi Android Studio Komputer Lab
            </label>
            <select
              value={config.studioId}
              onChange={(e) =>
                onUpdateConfig({ studioId: e.target.value as AndroidStudioId })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-teal-700"
            >
              {ANDROID_STUDIO_VERSIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  Android Studio {v.codename} ({v.versionNumber}) · AGP {v.agpVersion}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1.5">
              {spec.authLibraryNote} · JDK {spec.jdkVersion}
            </p>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Arsitektur UI Android
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(
                [
                  { id: 'compose', label: 'Compose' },
                  { id: 'xml', label: 'XML Views' },
                ] as { id: AndroidUiFramework; label: string }[]
              ).map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => onUpdateConfig({ framework: fw.id })}
                  className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                    config.framework === fw.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {fw.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Aplikasi
            </label>
            <input
              type="text"
              value={config.appName}
              onChange={(e) => onUpdateConfig({ appName: e.target.value })}
              placeholder="Klinik Sehat"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Package Name / Application ID
            </label>
            <input
              type="text"
              value={config.packageName}
              onChange={(e) => onUpdateConfig({ packageName: e.target.value })}
              placeholder="com.klinik.sehat"
              className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Google OAuth Web Client ID (Opsional — dapat diisi nanti di res/values/strings.xml)
          </label>
          <input
            type="text"
            value={config.webClientId}
            onChange={(e) => onUpdateConfig({ webClientId: e.target.value })}
            placeholder="1234567890-abcdefg.apps.googleusercontent.com"
            className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-200 rounded-xl focus:outline-none focus:border-teal-700"
          />
        </div>
      </section>

      {/* IDE File Explorer & Code Preview */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* File Tree Sidebar */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-4 overflow-y-auto clean-scroll max-h-[640px]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 pb-3 mb-2 border-b border-slate-200">
            <FolderOpen className="w-4 h-4 text-teal-700" />
            <span>Struktur File ({files.length} file)</span>
          </div>

          <div className="space-y-1">
            {files.map((file) => {
              const active = file.path === activeFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  <FileCode2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      active ? 'text-teal-100' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-medium truncate">
                      {file.path}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Code Viewer */}
        <div className="lg:col-span-8 flex flex-col bg-slate-950 text-slate-100">
          <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-mono font-semibold text-white truncate">
                {activeFile?.path}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {activeFile?.description}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Kode</span>
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 p-5 text-xs font-mono leading-relaxed overflow-auto clean-scroll max-h-[580px] text-slate-200">
            <code>{activeFile?.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
