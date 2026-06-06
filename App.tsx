import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType } from 'react-native-webview';

const SERVER_URL_KEY = 'ommini.serverUrl';
const DEFAULT_SERVER_URL = 'https://tempname.tail8ad981.ts.net/';

const normalizeUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return withProtocol.endsWith('/') ? withProtocol : `${withProtocol}/`;
};

export default function App() {
  const webViewRef = useRef<WebViewType>(null);
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [draftUrl, setDraftUrl] = useState(DEFAULT_SERVER_URL);
  const [showSettings, setShowSettings] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('');
  const [pageTitle, setPageTitle] = useState('OmniVoice');

  useEffect(() => {
    AsyncStorage.getItem(SERVER_URL_KEY).then((savedUrl) => {
      if (savedUrl) {
        setServerUrl(savedUrl);
        setDraftUrl(savedUrl);
        setShowSettings(false);
      }
    });
  }, []);

  const normalizedDraftUrl = useMemo(() => normalizeUrl(draftUrl), [draftUrl]);

  const saveServerUrl = async () => {
    if (!normalizedDraftUrl) {
      setConnectionStatus('Informe o endereco HTTPS do OmniVoice.');
      return;
    }
    await AsyncStorage.setItem(SERVER_URL_KEY, normalizedDraftUrl);
    setServerUrl(normalizedDraftUrl);
    setDraftUrl(normalizedDraftUrl);
    setShowSettings(false);
    setConnectionStatus('');
  };

  const testConnection = async () => {
    if (!normalizedDraftUrl) {
      setConnectionStatus('Informe o endereco antes de testar.');
      return;
    }
    setConnectionStatus('Testando conexao...');
    try {
      const response = await fetch(normalizedDraftUrl, { method: 'GET' });
      setConnectionStatus(response.ok ? 'Conexao OK.' : `Servidor respondeu HTTP ${response.status}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'erro desconhecido';
      setConnectionStatus(`Nao conectou: ${message}`);
    }
  };

  if (showSettings) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.setupContainer}
        >
          <View style={styles.brandMark}>
            <Text style={styles.brandPulse}>~</Text>
          </View>
          <Text style={styles.title}>OmniVoice Mobile</Text>
          <Text style={styles.subtitle}>
            Use o endereco HTTPS do seu servidor local, Tailscale Funnel ou dominio com tunnel.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Endereco do servidor</Text>
            <TextInput
              value={draftUrl}
              onChangeText={setDraftUrl}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              placeholder="https://tempname.tail8ad981.ts.net/"
              placeholderTextColor="#64748b"
              style={styles.input}
            />
            <Text style={styles.helpText}>
              Para microfone no mobile, prefira HTTPS. HTTP por IP local pode bloquear gravacao.
            </Text>
          </View>

          {connectionStatus ? <Text style={styles.statusText}>{connectionStatus}</Text> : null}

          <View style={styles.actions}>
            <Pressable style={[styles.button, styles.secondaryButton]} onPress={testConnection}>
              <Text style={styles.secondaryButtonText}>Testar</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.primaryButton]} onPress={saveServerUrl}>
              <Text style={styles.primaryButtonText}>Abrir app</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <View style={styles.topBarTitle}>
          <Text style={styles.topBarLabel}>{pageTitle || 'OmniVoice'}</Text>
          <Text style={styles.topBarUrl} numberOfLines={1}>{serverUrl}</Text>
        </View>
        <Pressable style={styles.topBarButton} onPress={() => webViewRef.current?.reload()}>
          <Text style={styles.topBarButtonText}>Recarregar</Text>
        </Pressable>
        <Pressable style={styles.topBarButton} onPress={() => setShowSettings(true)}>
          <Text style={styles.topBarButtonText}>Servidor</Text>
        </Pressable>
      </View>

      <View style={styles.webContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: serverUrl }}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onNavigationStateChange={(state) => {
            if (state.title) setPageTitle(state.title);
          }}
          onError={(event) => {
            setConnectionStatus(event.nativeEvent.description);
            setShowSettings(true);
          }}
          allowsInlineMediaPlayback
          allowsBackForwardNavigationGestures
          javaScriptEnabled
          mediaPlaybackRequiresUserAction={false}
          originWhitelist={['https://*', 'http://*']}
          pullToRefreshEnabled
          style={styles.webView}
        />
        {isLoading ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator color="#22d3ee" />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#090d14',
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 18,
  },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1f3b46',
  },
  brandPulse: {
    color: '#22d3ee',
    fontSize: 34,
    fontWeight: '800',
    marginTop: -8,
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 16,
    lineHeight: 23,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  input: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#263445',
    backgroundColor: '#111827',
    color: '#f8fafc',
    paddingHorizontal: 14,
    fontSize: 16,
  },
  helpText: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 18,
  },
  statusText: {
    color: '#22d3ee',
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#0891b2',
  },
  secondaryButton: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#263445',
  },
  primaryButtonText: {
    color: '#ecfeff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '700',
  },
  topBar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#090d14',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  topBarTitle: {
    flex: 1,
    minWidth: 0,
  },
  topBarLabel: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '800',
  },
  topBarUrl: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  topBarButton: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#263445',
  },
  topBarButtonText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
  },
  webContainer: {
    flex: 1,
    backgroundColor: '#05070a',
  },
  webView: {
    flex: 1,
    backgroundColor: '#05070a',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#263445',
  },
});
