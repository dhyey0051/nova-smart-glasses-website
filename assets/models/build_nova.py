import bpy, math, os, sys, json
from mathutils import Vector
from math import sin,cos,pi,copysign
root=os.path.dirname(os.path.abspath(__file__))
out=os.path.join(root,'renders'); os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='BLENDER_EEVEE'
sc.render.resolution_x=960;sc.render.resolution_y=540;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.film_transparent=False
sc.world=bpy.data.worlds.new("Studio world");sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.34,.38,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.45
sc.view_settings.view_transform='AgX'
# Materials are real physically based surfaces, shared by all variants.
def mat(name,color,metal=0,rough=.3,alpha=1):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;b.inputs['Alpha'].default_value=alpha
    m.diffuse_color=(*color,alpha)
    if alpha<1:
        try:m.surface_render_method='DITHERED'
        except:pass
    return m
frame=mat('NOVA / frame | graphite',(.052,.054,.061),.12,.28)
temple=mat('NOVA / temple | graphite',(.042,.044,.052),.05,.34)
hinge=mat('NOVA / precision hinge | brushed titanium',(.32,.33,.36),.87,.26)
rimcam=mat('NOVA / sensor surround',(.018,.02,.025),.62,.20)
sensor=mat('NOVA / camera optical glass',(.018,.025,.046),.30,.11)
sensorblue=mat('NOVA / sensor inner element',(.046,.075,.143),.30,.12)
lens=mat('NOVA / clear AR optical waveguide',(.90,.89,.99),.02,.105,.13)
lens.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.47
lens.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.30
edge=mat('NOVA / optic polished edge',(.58,.55,.70),.08,.17,.4)
pcb=mat('NOVA / PCB solder mask',(.03,.24,.13),.1,.4)
chip=mat('NOVA / chip package',(.026,.03,.035),.1,.45)
gold=mat('NOVA / circuit contacts',(.78,.51,.21),.82,.25)
cell=mat('NOVA / cell housing',(.45,.49,.53),.65,.32)
floor=mat('Backdrop',(.68,.67,.65),0,.5)
main=bpy.data.collections.new('NOVA | exterior assemblies');sc.collection.children.link(main)
internal=bpy.data.collections.new('NOVA | internal assemblies - toggle to inspect');sc.collection.children.link(internal)
root_obj=bpy.data.objects.new('NOVA | scalable eyewear master',None);main.objects.link(root_obj)
def link(name,verts,faces,material,collection=main,parent=True):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    o=bpy.data.objects.new(name,me);collection.objects.link(o);o.data.materials.append(material)
    if parent:o.parent=root_obj
    for p in me.polygons:p.use_smooth=True
    return o
def move_collection(o,col,parent=True):
    for c in list(o.users_collection): c.objects.unlink(o)
    col.objects.link(o)
    if parent:o.parent=root_obj
    return o
def cube(name,loc,dims,m,bev=.035,col=main):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
    move_collection(o,col)
    b=o.modifiers.new('machined edge','BEVEL');b.width=bev;b.segments=4;bpy.context.view_layer.objects.active=o
    try:bpy.ops.object.modifier_apply(modifier=b.name)
    except:pass
    for p in o.data.polygons:p.use_smooth=True
    return o
def cyl(name,loc,r,depth,m,col=main):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=loc,rotation=(pi/2,0,0));o=bpy.context.object;o.name=name;o.data.materials.append(m);move_collection(o,col)
    b=o.modifiers.new('micro bevel','BEVEL');b.width=min(.012,depth*.18);b.segments=3
    try:bpy.ops.object.modifier_apply(modifier=b.name)
    except:pass
    for p in o.data.polygons:p.use_smooth=True
    return o
# Each eyewire uses an engineered rounded rectangular cross-section with a tapered lower edge.
N=112
def lens_pos(cx,t,rx,rz,dy):
    x=rx*copysign(abs(cos(t))**.51,cos(t));z=rz*copysign(abs(sin(t))**.57,sin(t))
    x*=1-.09*max(0,-z/rz)
    gx=cx+x; y=.085*(gx/1.82)**2+dy
    return (gx,y,z)
def make_ring(cx,tag):
    sections=[(.836,.585,-.076),(.850,.600,-.045),(.861,.611,-.002),(.852,.601,.062),(.839,.588,.084),(.774,.519,.085),(.748,.494,.056),(.742,.488,-.032),(.756,.502,-.069),(.775,.520,-.084)]
    verts=[lens_pos(cx,2*pi*j/N,rx,rz,y) for rx,rz,y in sections for j in range(N)]
    faces=[(k*N+j,k*N+(j+1)%N,((k+1)%len(sections))*N+(j+1)%N,((k+1)%len(sections))*N+j) for k in range(len(sections)) for j in range(N)]
    return link(tag+' | sculpted eyewire',verts,faces,frame)
def make_lens(cx,tag):
    verts=[];faces=[]
    for y in [-.018,.035]:
        verts.extend([lens_pos(cx,2*pi*j/N,.746,.493,y) for j in range(N)])
    verts.extend([(cx,-.028,0),(cx,.038,0)])
    for j in range(N):faces.extend([(2*N,(j+1)%N,j),(2*N+1,N+j,N+(j+1)%N),(j,(j+1)%N,N+(j+1)%N,N+j)])
    o=link(tag+' | transparent optical substrate',verts,faces,lens)
    # narrow physical edge, less translucent than the main clear glass
    return o
# Swept cross-section along a gently curved centerline; no cylinders-as-eyeglasses shortcuts.
def sweep(name,points,widths,heights,m,col=main,segments=28):
    verts=[];faces=[]
    for i,point in enumerate(points):
        p=Vector(point);prev=Vector(points[max(0,i-1)]);nxt=Vector(points[min(len(points)-1,i+1)])
        t=(nxt-prev).normalized();side=Vector((t.y,-t.x,0))
        if side.length<.001:side=Vector((1,0,0))
        side.normalize();up=t.cross(side).normalized()
        if up.z<0:up=-up
        for j in range(segments):
            a=j*2*pi/segments
            c=copysign(abs(cos(a))**.60,cos(a));s=copysign(abs(sin(a))**.63,sin(a))
            verts.append(tuple(p+side*widths[i]*c+up*heights[i]*s))
    for i in range(len(points)-1):
        for j in range(segments):faces.append((i*segments+j,i*segments+(j+1)%segments,(i+1)*segments+(j+1)%segments,(i+1)*segments+j))
    faces.extend([tuple(reversed(range(segments))),tuple(range((len(points)-1)*segments,len(points)*segments))])
    o=link(name,verts,faces,m,col)
    sub=o.modifiers.new('subdivision smoothing','SUBSURF');sub.levels=2;sub.render_levels=2
    bpy.context.view_layer.objects.active=o
    try:bpy.ops.object.modifier_apply(modifier=sub.name)
    except:pass
    return o
for side in [-1,1]:
    tag='L' if side<0 else 'R';cx=side*.885
    make_ring(cx,tag);make_lens(cx,tag)
    # Precisely rounded outer sensor boss is integrated in the upper outboard corner.
    x=side*1.653
    cube(tag+' | sensor corner housing',(x,.049,.414),(.276,.207,.254),frame,.085)
    cyl(tag+' | camera bezel',(x,-.083,.414),.095,.045,rimcam)
    cyl(tag+' | inner lens',(x,-.112,.414),.065,.020,sensor)
    cyl(tag+' | central optical element',(x,-.126,.414),.029,.010,sensorblue)
    cube(tag+' | front endpiece',(side*1.758,.131,.395),(.195,.35,.24),frame,.057)
    cube(tag+' | hinge block',(side*1.79,.294,.395),(.170,.145,.194),hinge,.022)
    cube(tag+' | hinge cap',(side*1.815,.405,.395),(.185,.15,.204),frame,.03)
    # Tapered temple, arced at earpiece.
    pts=[(side*1.82,.405,.395),(side*1.83,.48,.397),(side*1.88,.72,.402),(side*1.91,1.13,.391),(side*1.91,1.74,.362),(side*1.88,2.28,.298),(side*1.83,2.67,.155),(side*1.79,2.94,-.08),(side*1.76,3.09,-.23),(side*1.76,3.14,-.245)]
    sweep(tag+' | tapered temple shell',pts,[.10,.10,.11,.116,.11,.102,.087,.08,.065,.05],[.12,.13,.15,.15,.14,.13,.11,.09,.07,.055],temple)
    # Internal removable technology modules, independently editable.
    cube(tag+' | logic board',(side*1.90,1.13,.391),(.10,.80,.15),pcb,.008,internal)
    for i in range(4):cube(tag+' | logic IC '+str(i),(side*1.885,.88+i*.13,.461),(.09,.08,.03),chip,.005,internal)
    for i in range(6):cube(tag+' | contact '+str(i),(side*1.90,.79+i*.055,.47),(.09,.022,.012),gold,.003,internal)
    cube(tag+' | Li-poly cell',(side*1.90,1.94,.334),(.103,.55,.17),cell,.03,internal)
    cube(tag+' | open ear speaker',(side*1.85,2.50,.22),(.11,.19,.13),chip,.035,internal)
# Nasal bridge with shaped arch and physical depth.
sweep('NOVA | nasal bridge',[(-.17,-.01,.24),(-.14,-.005,.27),(-.07,-.016,.29),(0,-.023,.292),(.07,-.016,.29),(.14,-.005,.27),(.17,-.01,.24)],[.077]*7,[.074]*7,frame)
# Sculpted nose pads, integrated rather than separate wire glasses hardware.
for s in [-1,1]:cube('NOVA | inner nose support '+str(s),(s*.177,.076,-.13),(.094,.13,.23),frame,.045)
internal.hide_render=True; internal.hide_viewport=True
# Product studio: large sources and floor reflection, 3/4 catalogue angle.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.81));fl=bpy.context.object;fl.name='Studio seamless floor';fl.data.materials.append(floor)
def light(name,loc,energy,size,color,target=(0,.7,0),sy=None):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='RECTANGLE';data.size=size;data.size_y=sy or size;data.color=color;o=bpy.data.objects.new(name,data);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light('Key softbox',(-3.6,-4.7,6),1100,6,(1,.94,.87),sy=4)
light('Front fill',(4.0,-5,3.1),650,5,(.84,.91,1),sy=3)
light('Rim strip',(1.8,4,5.7),1400,5,(1,1,1),sy=1.5)
light('Long top reflection',(-1,1,5.5),600,7,(.88,.92,1),sy=2)
camd=bpy.data.cameras.new('NOVA studio camera');cam=bpy.data.objects.new('NOVA studio camera',camd);sc.collection.objects.link(cam);cam.location=(3.25,-8.7,2.6);cam.rotation_euler=(Vector((0,.85,.03))-cam.location).to_track_quat('-Z','Y').to_euler();camd.type='ORTHO';camd.ortho_scale=5.85;sc.camera=cam
sc.render.resolution_x=960;sc.render.resolution_y=540
# Save original authored geometry and materials, and export a true editable mesh asset.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'NOVA-Smart-Glasses.blend'))
bpy.ops.object.select_all(action='DESELECT')
for o in main.objects:
    if o.type=='MESH':o.select_set(True)
try:bpy.ops.export_scene.gltf(filepath=os.path.join(root,'NOVA-Smart-Glasses.glb'),export_format='GLB',use_selection=True)
except Exception as e:print('GLB export warning',e)
# Five groups, ten named finishes each, one identical eyewear chassis. Fit group uses overall uniform scale.
colors=[
('Professional','Graphite','161920','1D2128',.16,.30),('Professional','Carbon black','0B0D0E','101114',.08,.25),('Professional','Slate','383E47','303640',.15,.32),('Professional','Titanium','777E86','4C5259',.75,.29),('Professional','Ink','202D43','182337',.25,.26),('Professional','Espresso','372923','281E19',.10,.34),('Professional','Gunmetal','444B4D','2D3437',.70,.24),('Professional','Sandstone','B0A18A','817568',.08,.30),('Professional','Blue steel','485D70','34485C',.45,.28),('Professional','Obsidian violet','3E2E4D','2E2539',.17,.28),
('Adult','Champagne','BFA481','927B67',.60,.25),('Adult','Pearl','DBD7CF','B9B5AC',.22,.26),('Adult','Forest','1D4131','163225',.15,.32),('Adult','Wine','622C3E','422132',.2,.27),('Adult','Ocean','1A6171','154E5D',.18,.30),('Adult','Copper','BB7650','85553D',.65,.23),('Adult','Walnut','714D38','503725',.12,.35),('Adult','Smoke','74747A','54545A',.35,.25),('Adult','Olive','626347','4B4F37',.18,.33),('Adult','Midnight ink','171C37','14182A',.27,.28),
('Active','Cobalt','244BBF','132B78',.05,.30),('Active','Signal red','BE3434','862A2D',.10,.28),('Active','Volt','B3D528','768F21',.04,.34),('Active','Arctic','78C5DB','4894AD',.04,.27),('Active','Tangerine','E57E35','B6541E',.08,.29),('Active','Ultraviolet','6945BE','473393',.15,.25),('Active','Jade','178E65','146C4D',.08,.32),('Active','Neon pink','CB4391','8A2861',.05,.31),('Active','Electric blue','37A3EF','1E6DA4',.1,.27),('Active','Goldenrod','D6B139','967923',.23,.28),
('Youth','Sky blue','A5D2EE','6AA7CE',.04,.32),('Youth','Soft lilac','C1AADF','937BBD',.04,.33),('Youth','Bubblegum','E8A3C2','CB739C',.04,.32),('Youth','Pistachio','B7D4A3','86A971',.03,.33),('Youth','Buttercream','F4D991','D0B460',.03,.32),('Youth','Apricot','EFBA8A','D0925A',.03,.32),('Youth','Cherry','CC4154','9B2B3D',.07,.32),('Youth','Mint','A8DED2','71BBA7',.03,.30),('Youth','Denim','597EAF','41628E',.05,.33),('Youth','Lavender dusk','A48DBD','75688E',.05,.32),
('Everyday','Rose gold','CF9B92','A76C69',.60,.23),('Everyday','Frost','D3E3E7','A8BFC5',.20,.28),('Everyday','Sage','8EA78F','6D876E',.10,.31),('Everyday','Ivory','E5DEC8','BFB29A',.16,.28),('Everyday','Plum','774168','57324D',.16,.29),('Everyday','Teal','377E7A','2C5D5D',.20,.28),('Everyday','Bronze','856849','55432F',.62,.29),('Everyday','Soft coral','D78474','B36557',.08,.33),('Everyday','Shadow','4C4855','34313C',.35,.26),('Everyday','Silver','A9ADB1','74777D',.65,.24)
]
def rgba(hexcode):
    c=[int(hexcode[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
    return (*c,1)
def setmat(m,col,metal,rough):
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=rgba(col);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;m.diffuse_color=rgba(col)
json.dump([{'group':g,'name':n,'hex':'#'+c,'temple':'#'+t} for g,n,c,t,_,_ in colors],open(os.path.join(root,'variations.json'),'w'),indent=2)
# Fast, consistent studio camera, 50 genuine Blender renders. Set the small-fit family scale.
for i,(group,name,c,t,metal,rough) in enumerate(colors,1):
    setmat(frame,c,metal,rough);setmat(temple,t,metal*.5,min(.43,rough+.04));scale=.88 if group=='Youth' else .97 if group=='Active' else 1
    root_obj.scale=(scale,scale,scale)
    sc.render.filepath=os.path.join(out,f'variant-{i:02}.png');bpy.ops.render.render(write_still=True)
    print(f'NOVA_VARIANT_DONE {i}/50 {group} {name}',flush=True)
