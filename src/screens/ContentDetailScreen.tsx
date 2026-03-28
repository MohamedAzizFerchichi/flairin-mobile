import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Linking,
  TouchableWithoutFeedback,
} from 'react-native';
import { Platform, StatusBar } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Video, ResizeMode } from 'expo-av';
import {
  ArrowLeft,
  Heart,
  Eye,
  Share2,
  ExternalLink,
  Play,
} from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ContentWithCreator, ContentImage } from '../types';
import { NavigationProp, RouteProp } from '@react-navigation/native';

  const { width } = Dimensions.get('window');
  const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44;

interface ContentDetailScreenProps {
  navigation: NavigationProp<any>;
  route: RouteProp<{ params: { contentId: string } }, 'params'>;
}

export default function ContentDetailScreen({
  navigation,
  route,
}: ContentDetailScreenProps) {
  const { contentId } = route.params;
  const { user } = useAuth();
  const [content, setContent] = useState<ContentWithCreator | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<Video>(null);
  const scrollY = useSharedValue(0);

  useEffect(() => {
    fetchContent();
    incrementViewCount();
  }, [contentId]);

  useEffect(() => {
    if (user && content) {
      checkLiked();
      checkFollowing();
    }
  }, [user, content]);

  const fetchContent = async () => {
    try {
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
            id,
            image_url,
            display_order,
            product_title,
            product_url
          )
        `)
        .eq('id', contentId)
        .eq('is_active', true)
        .single();

      if (contentError) throw contentError;

      // Fetch creator profile separately
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, display_name, username, profile_image_url')
        .eq('user_id', contentData.creator_user_id)
        .single();

      if (profileError) throw profileError;

      const formattedContent: ContentWithCreator = {
        id: contentData.id,
        title: contentData.title,
        description: contentData.description,
        video_url: contentData.video_url,
        creator_user_id: contentData.creator_user_id,
        creator_name: profileData?.display_name || 'Unknown',
        creator_username: profileData?.username,
        creator_avatar: profileData?.profile_image_url,
        like_count: contentData.like_count || 0,
        view_count: contentData.view_count || 0,
        created_at: contentData.created_at,
        content_images: contentData.content_images || [],
      };

      setContent(formattedContent);
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async () => {
    try {
      await supabase.rpc('increment_content_views', {
        content_id: contentId,
      });
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const checkLiked = async () => {
    if (!user || !content) return;

    try {
      const { data, error } = await supabase
        .from('content_likes')
        .select('id')
        .eq('content_id', contentId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!error) {
        setIsLiked(!!data);
      }
    } catch (error) {
      console.error('Error checking liked:', error);
    }
  };

  const checkFollowing = async () => {
    if (!user || !content) return;

    try {
      const { data, error } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_user_id', user.id)
        .eq('following_user_id', content.creator_user_id)
        .maybeSingle();

      if (!error) {
        setIsFollowing(!!data);
      }
    } catch (error) {
      console.error('Error checking following:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isLiked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('content_id', contentId)
          .eq('user_id', user.id);

        setIsLiked(false);
        setContent((prev) =>
          prev ? { ...prev, like_count: Math.max(0, prev.like_count - 1) } : null
        );
      } else {
        await supabase.from('content_likes').insert({
          content_id: contentId,
          user_id: user.id,
        });

        setIsLiked(true);
        setContent((prev) =>
          prev ? { ...prev, like_count: prev.like_count + 1 } : null
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleFollow = async () => {
    if (!user || !content) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isFollowing) {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_user_id', user.id)
          .eq('following_user_id', content.creator_user_id);

        setIsFollowing(false);
      } else {
        await supabase.from('followers').insert({
          follower_user_id: user.id,
          following_user_id: content.creator_user_id,
        });

        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const openProductLink = (url: string | null | undefined) => {
    if (!url) return;
    Linking.openURL(url);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  if (!content) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Content not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Image or Video */}
        <Animated.View entering={FadeIn.duration(600)}>
          {content.video_url && !isVideoPlaying ? (
            // Show thumbnail with play button for videos
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setIsVideoPlaying(true);
                setIsPlaying(true);
                videoRef.current?.playAsync();
              }}
            >
              <Image
                source={{
                  uri:
                    content.content_images?.find(img => img.display_order === 0)?.image_url ||
                    content.content_images?.[0]?.image_url ||
                    'https://via.placeholder.com/600x400?text=No+Image',
                }}
                style={styles.headerImage}
              />
              <View style={styles.playButtonOverlay}>
                <View style={styles.playButton}>
                  <Play size={40} color="#fff" fill="#fff" />
                </View>
              </View>
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.imageGradient}
              />
            </TouchableOpacity>
          ) : content.video_url && isVideoPlaying ? (
            // Show video player when playing (touch-only controls)
            <TouchableWithoutFeedback
              onPress={async () => {
                try {
                  if (isPlaying) {
                    await videoRef.current?.pauseAsync();
                    setIsPlaying(false);
                  } else {
                    await videoRef.current?.playAsync();
                    setIsPlaying(true);
                  }
                } catch (e) {
                  console.error('Video toggle error', e);
                }
              }}
            >
              <View>
                <Video
                  ref={videoRef}
                  source={{ uri: content.video_url }}
                  style={styles.headerImage}
                  resizeMode={ResizeMode.CONTAIN}
                  useNativeControls={false}
                  shouldPlay={isPlaying}
                  onPlaybackStatusUpdate={(status) => {
                    if ('didJustFinish' in status && status.didJustFinish) {
                      setIsPlaying(false);
                      setIsVideoPlaying(false);
                    }
                  }}
                />
                {!isPlaying && (
                  <View style={styles.playButtonOverlay} pointerEvents="none">
                    <View style={styles.playButton}>
                      <Play size={40} color="#fff" fill="#fff" />
                    </View>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          ) : (
            // Show image for non-video content
            <>
              <Image
                source={{
                  uri:
                    content.content_images?.find(img => img.display_order === 0)?.image_url ||
                    content.content_images?.[0]?.image_url ||
                    'https://via.placeholder.com/600x400?text=No+Image',
                }}
                style={styles.headerImage}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.imageGradient}
              />
            </>
          )}
        </Animated.View>

        <TouchableOpacity
          style={[styles.backButton, { top: TOP_INSET }]}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>

        {/* Content Info */}
        <Animated.View entering={SlideInRight.duration(500)} style={styles.contentSection}>
          {/* Creator Info */}
          <TouchableOpacity
            style={styles.creatorSection}
            onPress={() =>
              navigation.navigate('CreatorProfile', { userId: content.creator_user_id })
            }
          >
            <Image
              source={{
                uri:
                  content.creator_avatar ||
                  'https://via.placeholder.com/50?text=User',
              }}
              style={styles.creatorAvatar}
            />
            <View style={styles.creatorInfo}>
              <Text style={styles.creatorName}>{content.creator_name}</Text>
              {content.creator_username && (
                <Text style={styles.creatorUsername}>
                  @{content.creator_username}
                </Text>
              )}
            </View>
            {user && user.id !== content.creator_user_id && (
              <TouchableOpacity
                style={[
                  styles.followBtn,
                  isFollowing && styles.followingBtn,
                ]}
                onPress={handleFollow}
              >
                <Text
                  style={[
                    styles.followBtnText,
                    isFollowing && styles.followingBtnText,
                  ]}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          {/* Title */}
          <Animated.Text
            entering={FadeInDown.delay(200).duration(500)}
            style={styles.title}
          >
            {content.title}
          </Animated.Text>

          {/* Description */}
          {content.description && (
            <Animated.Text
              entering={FadeInDown.delay(300).duration(500)}
              style={styles.description}
            >
              {content.description}
            </Animated.Text>
          )}

          {/* Actions */}
          <Animated.View
            entering={FadeInDown.delay(400).duration(500)}
            style={styles.actionsContainer}
          >
            <LikeButton isLiked={isLiked} onPress={handleLike} count={content.like_count} />
            
            <View style={styles.actionItem}>
              <Eye size={20} color="#666" />
              <Text style={styles.actionText}>{content.view_count}</Text>
            </View>

            <TouchableOpacity style={styles.actionItem}>
              <Share2 size={20} color="#666" />
            </TouchableOpacity>
          </Animated.View>

          {/* Product Images */}
          {content.content_images && content.content_images.length > 0 && (
            <Animated.View entering={FadeInDown.delay(500).duration(500)}>
              <Text style={styles.sectionTitle}>Products</Text>
              {content.content_images
                .sort((a, b) => a.display_order - b.display_order)
                .map((image, index) => (
                  <ProductCard
                    key={image.id}
                    image={image}
                    index={index}
                    onPress={() => openProductLink(image.product_url)}
                  />
                ))}
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

interface LikeButtonProps {
  isLiked: boolean;
  onPress: () => void;
  count: number;
}

function LikeButton({ isLiked, onPress, count }: LikeButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(1.2),
      withSpring(1)
    );
    onPress();
  };

  return (
    <TouchableOpacity style={styles.actionItem} onPress={handlePress}>
      <Animated.View style={animatedStyle}>
        <Heart
          size={20}
          color={isLiked ? '#ff4757' : '#666'}
          fill={isLiked ? '#ff4757' : 'transparent'}
        />
      </Animated.View>
      <Text style={styles.actionText}>{count}</Text>
    </TouchableOpacity>
  );
}

interface ProductCardProps {
  image: ContentImage;
  index: number;
  onPress: () => void;
}

function ProductCard({ image, index, onPress }: ProductCardProps) {
  return (
    <Animated.View entering={FadeInDown.delay(600 + index * 100).duration(500)}>
      <TouchableOpacity style={styles.productCard} onPress={onPress}>
        <Image
          source={{ uri: image.image_url }}
          style={styles.productImage}
        />
        <View style={styles.productInfo}>
          <Text style={styles.productTitle}>
            {image.product_title || 'Product'}
          </Text>
          {image.product_url && (
            <View style={styles.productLinkContainer}>
              <ExternalLink size={16} color="#667eea" />
              <Text style={styles.productLinkText}>View Product</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
  headerImage: {
    width: width,
    height: 400,
    backgroundColor: '#e0e0e0',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(102, 126, 234, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 100,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentSection: {
    padding: 16,
  },
  creatorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  creatorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  creatorInfo: {
    flex: 1,
  },
  creatorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  creatorUsername: {
    fontSize: 14,
    color: '#666',
  },
  followBtn: {
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followingBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#667eea',
  },
  followBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  followingBtnText: {
    color: '#667eea',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 24,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  productLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productLinkText: {
    fontSize: 14,
    color: '#667eea',
    marginLeft: 4,
  },
});
