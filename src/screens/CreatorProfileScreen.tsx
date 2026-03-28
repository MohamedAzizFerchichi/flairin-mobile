import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  FlatList,
  Linking,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Instagram,
  Youtube,
  Twitter,
  Globe,
  Heart,
  Eye,
  ArrowLeft,
} from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Profile, CreatorContent } from '../types';
import { NavigationProp, RouteProp } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 48) / 3;

interface CreatorProfileScreenProps {
  navigation: NavigationProp<any>;
  route: RouteProp<{ params: { userId: string } }, 'params'>;
}

export default function CreatorProfileScreen({
  navigation,
  route,
}: CreatorProfileScreenProps) {
  const { userId } = route.params;
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [contents, setContents] = useState<CreatorContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    fetchProfile();
    fetchContents();
    fetchFollowerCounts();
    if (user && user.id !== userId) {
      checkFollowing();
    }
  }, [userId, user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchContents = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_content')
        .select(`
          id,
          title,
          video_url,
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
        .eq('creator_user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContents(data || [] );
    } catch (error) {
      console.error('Error fetching contents:', error);
    }
  };

  const fetchFollowerCounts = async () => {
    try {
      const [followersResult, followingResult] = await Promise.all([
        supabase
          .from('followers')
          .select('id', { count: 'exact', head: true })
          .eq('following_user_id', userId),
        supabase
          .from('followers')
          .select('id', { count: 'exact', head: true })
          .eq('follower_user_id', userId),
      ]);

      setFollowerCount(followersResult.count || 0);
      setFollowingCount(followingResult.count || 0);
    } catch (error) {
      console.error('Error fetching follower counts:', error);
    }
  };

  const checkFollowing = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_user_id', user.id)
        .eq('following_user_id', userId)
        .maybeSingle();

      if (!error) {
        setIsFollowing(!!data);
      }
    } catch (error) {
      console.error('Error checking following:', error);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isFollowing) {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_user_id', user.id)
          .eq('following_user_id', userId);

        setIsFollowing(false);
        setFollowerCount((prev) => Math.max(0, prev - 1));
      } else {
        await supabase.from('followers').insert({
          follower_user_id: user.id,
          following_user_id: userId,
        });

        setIsFollowing(true);
        setFollowerCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const openSocialLink = (url: string | null) => {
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

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Profile not found</Text>
      </View>
    );
  }

  const renderContentItem = ({ item, index }: { item: CreatorContent; index: number }) => {
    const thumbnail =
      item.content_images?.[0]?.image_url ||
      'https://via.placeholder.com/150?text=No+Image';

    return (
      <Animated.View entering={FadeIn.delay(index * 50)}>
        <TouchableOpacity
          style={styles.gridItem}
          onPress={() => navigation.navigate('ContentDetail', { contentId: item.id })}
        >
          <Image source={{ uri: thumbnail }} style={styles.gridImage} />
          <View style={styles.gridOverlay}>
            <View style={styles.gridStats}>
              <Heart size={16} color="#fff" fill="#fff" />
              <Text style={styles.gridStatText}>{item.like_count}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with background image */}
        <View style={styles.headerSection}>
          <Image
            source={{
              uri:
                profile.background_image_url ||
                'https://via.placeholder.com/600x200?text=Background',
            }}
            style={styles.backgroundImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.gradient}
          />
          
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Profile Info */}
        <Animated.View entering={SlideInDown.duration(500)} style={styles.profileSection}>
          <Image
            source={{
              uri:
                profile.profile_image_url ||
                'https://via.placeholder.com/100?text=User',
            }}
            style={styles.avatar}
          />

          <Text style={styles.displayName}>{profile.display_name}</Text>
          {profile.username && (
            <Text style={styles.username}>@{profile.username}</Text>
          )}

          {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{contents.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{followerCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{followingCount}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {/* Follow Button */}
          {user && user.id !== userId && (
            <TouchableOpacity
              style={[
                styles.followButton,
                isFollowing && styles.followingButton,
              ]}
              onPress={handleFollow}
            >
              <Text
                style={[
                  styles.followButtonText,
                  isFollowing && styles.followingButtonText,
                ]}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Social Links */}
          <View style={styles.socialLinks}>
            {profile.social_instagram && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink(profile.social_instagram)}
              >
                <Instagram size={24} color="#E4405F" />
              </TouchableOpacity>
            )}
            {profile.social_youtube && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink(profile.social_youtube)}
              >
                <Youtube size={24} color="#FF0000" />
              </TouchableOpacity>
            )}
            {profile.social_twitter && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink(profile.social_twitter)}
              >
                <Twitter size={24} color="#1DA1F2" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Content Grid */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>Posts</Text>
          <FlatList
            data={contents}
            renderItem={renderContentItem}
            keyExtractor={(item) => item.id}
            numColumns={3}
            scrollEnabled={false}
            columnWrapperStyle={styles.gridRow}
          />
        </View>
      </ScrollView>
    </View>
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
  headerSection: {
    height: 200,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: 200,
  },
  gradient: {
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
  profileSection: {
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: -50,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#fff',
    marginBottom: 12,
  },
  displayName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  bio: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e0e0e0',
  },
  followButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 16,
  },
  followingButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#667eea',
  },
  followButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  followingButtonText: {
    color: '#667eea',
  },
  socialLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  gridRow: {
    justifyContent: 'flex-start',
    gap: 4,
  },
  gridItem: {
    width: ITEM_WIDTH,
    height: ITEM_WIDTH,
    marginBottom: 4,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0,
  },
  gridStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridStatText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
});
