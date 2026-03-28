import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Platform,
  StatusBar,
  TouchableWithoutFeedback,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Heart, Eye, Play, LogOut, Search } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ContentWithCreator } from '../types';
import { NavigationProp } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44;
// Increase bottom inset on Android to account for navigation bar height
const BOTTOM_INSET = Platform.OS === 'ios' ? 34 : 80;
const ITEM_WIDTH = (width - 48) / 2;

interface ExploreScreenProps {
  navigation: NavigationProp<any>;
}

function PreviewVideo({ uri, poster }: { uri: string; poster?: string }) {
  const videoRef = useRef<Video | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    const start = async () => {
      try {
        setIsPreviewPlaying(true);
        await videoRef.current?.playAsync();
        timeoutRef.current = (setTimeout(async () => {
          if (!mounted) return;
          await videoRef.current?.pauseAsync();
          setIsPreviewPlaying(false);
        }, 3000) as unknown) as number;
      } catch (e) {
        setIsPreviewPlaying(false);
      }
    };

    start();

    return () => {
      mounted = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current as any);
      try {
        videoRef.current?.stopAsync?.();
      } catch (_) {}
    };
  }, [uri]);

  return isPreviewPlaying ? (
    <Video
      ref={videoRef}
      source={{ uri }}
      style={styles.thumbnail}
      resizeMode={ResizeMode.COVER}
      shouldPlay
      isMuted
      useNativeControls={false}
    />
  ) : (
    <Image source={{ uri: poster }} style={styles.thumbnail} />
  );
}

function SearchIcon() {
  return <Search size={18} color="#495057" />;
}

export default function ExploreScreen({ navigation }: ExploreScreenProps) {
  const [contents, setContents] = useState<ContentWithCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [likedContents, setLikedContents] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  const PAGE_SIZE = 10;

  useEffect(() => {
    fetchContents(true);
    if (user) {
      fetchUserLikes();
    }
  }, [user]);

  const fetchUserLikes = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('content_likes')
        .select('content_id')
        .eq('user_id', user.id);

      if (!error && data) {
        setLikedContents(new Set(data.map((like) => like.content_id)));
      }
    } catch (error) {
      console.error('Error fetching likes:', error);
    }
  };

  const fetchContents = async (reset: boolean = false) => {
    if (loadingMore || (!reset && !hasMore)) return;

    try {
      if (reset) {
        setLoading(true);
        setPage(0);
      } else {
        setLoadingMore(true);
      }

      const currentPage = reset ? 0 : page;
      const from = currentPage * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      // Fetch content without profiles join
      const { data: contentData, error: contentError } = await supabase
        .from('creator_content')
        .select(`
          id,
          title,
          description,
          video_url,
          creator_user_id,
          like_count,
          view_count,
          created_at,
          content_images (
            image_url,
            display_order
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (contentError) throw contentError;

      // Fetch creator profiles separately
      const creatorIds = Array.from(new Set((contentData || []).map(c => c.creator_user_id)));
      let profilesById = new Map<string, any>();
      
      if (creatorIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('user_id, display_name, username, profile_image_url')
          .in('user_id', creatorIds);

        if (profileError) throw profileError;
        profilesById = new Map((profileData || []).map((p: any) => [p.user_id, p]));
      }

      const formattedContents: ContentWithCreator[] = (contentData || []).map((item: any) => {
        const profile = profilesById.get(item.creator_user_id);
        
        return {
          id: item.id,
          title: item.title,
          description: item.description,
          video_url: item.video_url,
          creator_user_id: item.creator_user_id,
          creator_name: profile?.display_name || 'Unknown',
          creator_username: profile?.username,
          creator_avatar: profile?.profile_image_url,
          like_count: item.like_count || 0,
          view_count: item.view_count || 0,
          created_at: item.created_at,
          content_images: item.content_images || [],
        };
      });

      if (reset) {
        setContents(formattedContents);
      } else {
        setContents((prev) => [...prev, ...formattedContents]);
      }

      setHasMore(formattedContents.length === PAGE_SIZE);
      setPage(currentPage + 1);
    } catch (error) {
      console.error('Error fetching contents:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleLike = async (contentId: string) => {
    if (!user) {
      // Navigate to login if not authenticated
      navigation.navigate('Login');
      return;
    }

    const isLiked = likedContents.has(contentId);

    try {
      if (isLiked) {
        // Unlike
        await supabase
          .from('content_likes')
          .delete()
          .eq('content_id', contentId)
          .eq('user_id', user.id);

        setLikedContents((prev) => {
          const newSet = new Set(prev);
          newSet.delete(contentId);
          return newSet;
        });

        setContents((prev) =>
          prev.map((content) =>
            content.id === contentId
              ? { ...content, like_count: Math.max(0, content.like_count - 1) }
              : content
          )
        );
      } else {
        // Like
        await supabase.from('content_likes').insert({
          content_id: contentId,
          user_id: user.id,
        });

        setLikedContents((prev) => new Set([...prev, contentId]));

        setContents((prev) =>
          prev.map((content) =>
            content.id === contentId
              ? { ...content, like_count: content.like_count + 1 }
              : content
          )
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContents(true);
  }, []);

  const renderContentItem = ({ item, index }: { item: ContentWithCreator; index: number }) => {
    return (
      <ContentCard
        content={item}
        index={index}
        isLiked={likedContents.has(item.id)}
        onLike={handleLike}
        onPress={() => navigation.navigate('ContentDetail', { contentId: item.id })}
        onProfilePress={() =>
          navigation.navigate('CreatorProfile', { userId: item.creator_user_id })
        }
      />
    );
  }

  // PreviewVideo is now defined above and can be used here and in ContentCard.

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}> 
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {/* Top Navigation Bar */}
      <View style={[styles.topNav, { paddingTop: TOP_INSET, paddingBottom: 12 }]}> 
        <View style={styles.navLeft}>
          <Text style={styles.navTitle}>Flairin</Text>
        </View>
        <View style={styles.navRight}>
          <TouchableOpacity style={styles.exploreButton} onPress={() => { /* no-op: already on explore */ }}>
            <SearchIcon />
            <Text style={styles.exploreText}>Explore</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={async () => {
              await supabase.auth.signOut();
            }}
          >
            <LogOut size={20} color="#495057" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={contents}
        renderItem={renderContentItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[styles.listContent, { paddingBottom: 16 }]}
        columnWrapperStyle={styles.row}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#667eea']} />
        }
        onEndReached={() => fetchContents(false)}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color="#667eea" />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

interface ContentCardProps {
  content: ContentWithCreator;
  index: number;
  isLiked: boolean;
  onLike: (id: string) => void;
  onPress: () => void;
  onProfilePress: () => void;
}

function ContentCard({
  content,
  index,
  isLiked,
  onLike,
  onPress,
  onProfilePress,
}: ContentCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100)
        .duration(500)
        .springify()}
      style={[styles.cardContainer, animatedStyle]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.card}>
          {content.video_url ? (
            <PreviewVideo
              uri={content.video_url}
              poster={
                (content.content_images && content.content_images.length > 0
                  ? content.content_images.find(img => img.display_order === 0)?.image_url || content.content_images[0]?.image_url
                  : null) || 'https://via.placeholder.com/300x400?text=No+Image'
              }
            />
          ) : (
            <Image
              source={{
                uri:
                  (content.content_images && content.content_images.length > 0
                    ? content.content_images.find(img => img.display_order === 0)?.image_url || content.content_images[0]?.image_url
                    : null) || 'https://via.placeholder.com/300x400?text=No+Image',
              }}
              style={styles.thumbnail}
            />
          )}

          {content.video_url && (
            <View style={styles.playIcon} pointerEvents="none">
              <Play size={24} color="#fff" fill="#fff" />
            </View>
          )}

          <View style={styles.cardContent}>
            <TouchableOpacity onPress={onProfilePress} style={styles.creatorInfo}>
              <Image
                source={{
                  uri:
                    content.creator_avatar ||
                    'https://via.placeholder.com/40?text=User',
                }}
                style={styles.avatar}
              />
              <Text style={styles.creatorName} numberOfLines={1}>
                {content.creator_name}
              </Text>
            </TouchableOpacity>

            <Text style={styles.title} numberOfLines={2}>
              {content.title}
            </Text>

            <View style={styles.stats}>
              <TouchableOpacity
                style={styles.statItem}
                onPress={() => onLike(content.id)}
              >
                <Heart
                  size={16}
                  color={isLiked ? '#ff4757' : '#999'}
                  fill={isLiked ? '#ff4757' : 'transparent'}
                />
                <Text style={styles.statText}>{content.like_count}</Text>
              </TouchableOpacity>

              <View style={styles.statItem}>
                <Eye size={16} color="#999" />
                <Text style={styles.statText}>{content.view_count}</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: 'transparent',
  },
  exploreText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navTitle: {
    fontSize: Math.min(24, width * 0.06),
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  logoutButton: {
    paddingHorizontal: Math.max(12, width * 0.03),
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  logoutText: {
    fontSize: Math.min(14, width * 0.035),
    fontWeight: '600',
    color: '#495057',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  cardContainer: {
    width: ITEM_WIDTH,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    backgroundColor: '#e0e0e0',
  },
  playIcon: {
    position: 'absolute',
    top: 80,
    left: ITEM_WIDTH / 2 - 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 12,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  creatorName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
